use chrono::{DateTime, Duration, Utc};
use ed25519_dalek::{Signature, Verifier, VerifyingKey};
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::errors::AppError;
use crate::models::auth::{ChallengeResponse, UpdateProfileRequest, UserDto, VerifyRequest, VerifyResponse, WalletDto};
use crate::repositories;
use crate::state::AppState;

const CHALLENGE_TTL_MINUTES: i64 = 5;
const SESSION_TTL_DAYS: i64 = 30;

pub fn hash_token(token: &str) -> String {
    Sha256::digest(token.as_bytes())
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

fn pool(state: &AppState) -> Result<&sqlx::PgPool, AppError> {
    state
        .db
        .as_ref()
        .ok_or_else(|| AppError::Internal(anyhow::anyhow!("database not configured")))
}

fn decode_pubkey(address: &str) -> Result<[u8; 32], AppError> {
    let bytes = bs58::decode(address.trim())
        .into_vec()
        .map_err(|_| AppError::Validation("invalid wallet address encoding".into()))?;
    let arr: [u8; 32] = bytes
        .try_into()
        .map_err(|_| AppError::Validation("wallet address must be 32 bytes".into()))?;
    // Reject bytes that are not a valid ed25519 point early.
    VerifyingKey::from_bytes(&arr)
        .map_err(|_| AppError::Validation("invalid ed25519 public key".into()))?;
    Ok(arr)
}

pub async fn create_challenge(
    state: &AppState,
    wallet_address: &str,
    network: Option<String>,
) -> Result<ChallengeResponse, AppError> {
    let key = decode_pubkey(wallet_address)?;
    let _ = key; // validity checked; canonical address is what the wallet signs for

    let pool = pool(state)?;
    let address = wallet_address.trim().to_string();
    let network = network.unwrap_or_else(|| state.config.solana_network.clone());

    let nonce = Uuid::new_v4().simple().to_string();
    let issued_at = Utc::now();
    let expires_at = issued_at + Duration::minutes(CHALLENGE_TTL_MINUTES);

    let message = format!(
        "TrustLink wants you to sign in with your Solana wallet.\n\n\
         Wallet address: {address}\n\
         Cluster: {network}\n\
         Nonce: {nonce}\n\
         Issued At: {}\n\
         Expiration Time: {}\n\
         Domain: {}",
        issued_at.to_rfc3339(),
        expires_at.to_rfc3339(),
        state.config.auth_domain,
    );

    let id = repositories::auth::insert_challenge(
        pool, &address, &network, &nonce, &message, expires_at,
    )
    .await?;

    Ok(ChallengeResponse {
        challenge_id: id,
        nonce,
        message,
        expires_at,
    })
}

pub async fn verify_challenge(
    state: &AppState,
    req: &VerifyRequest,
) -> Result<VerifyResponse, AppError> {
    let pool = pool(state)?;

    let challenge = repositories::auth::get_challenge(pool, req.challenge_id)
        .await?
        .ok_or(AppError::NotFound)?;

    if challenge.consumed_at.is_some() {
        return Err(AppError::Conflict("challenge already used".into()));
    }
    let now = Utc::now();
    if challenge.expires_at <= now {
        return Err(AppError::Validation("challenge expired".into()));
    }

    // Verify the ed25519 signature over the exact stored message.
    let key_bytes = decode_pubkey(&challenge.wallet_address)?;
    let verifying_key = VerifyingKey::from_bytes(&key_bytes)
        .map_err(|_| AppError::Validation("invalid wallet address".into()))?;

    let sig_bytes = bs58::decode(req.signature.trim())
        .into_vec()
        .map_err(|_| AppError::Validation("invalid signature encoding".into()))?;
    let sig_arr: [u8; 64] = sig_bytes
        .try_into()
        .map_err(|_| AppError::Validation("signature must be 64 bytes".into()))?;
    let signature = Signature::from_bytes(&sig_arr);

    verifying_key
        .verify(challenge.message.as_bytes(), &signature)
        .map_err(|_| AppError::Unauthorized)?;

    // Atomically consume — prevents replay even under concurrent requests.
    if !repositories::auth::consume_challenge(pool, challenge.id).await? {
        return Err(AppError::Conflict("challenge already used".into()));
    }

    // Resolve or provision the user.
    let user_id = match repositories::auth::find_wallet_user(
        pool,
        &challenge.wallet_address,
        &challenge.network,
    )
    .await?
    {
        Some(id) => id,
        None => {
            repositories::auth::provision_user(pool, &challenge.wallet_address, &challenge.network)
                .await?
        }
    };

    // Issue session: 64 hex chars = 2 UUIDv4 = ~244 bits of entropy.
    let token = format!("{}{}", Uuid::new_v4().simple(), Uuid::new_v4().simple());
    let expires_at: DateTime<Utc> =
        repositories::auth::insert_session(pool, user_id, &hash_token(&token), SESSION_TTL_DAYS)
            .await?;

    let (username, display_name) = repositories::auth::get_profile(pool, user_id)
        .await?
        .unwrap_or((None, None));
    let wallets = repositories::auth::list_wallets(pool, user_id).await?;

    Ok(VerifyResponse {
        token,
        token_type: "Bearer",
        expires_at,
        user: UserDto {
            id: user_id,
            username,
            display_name,
            wallets: wallets
                .into_iter()
                .map(|w| WalletDto {
                    address: w.address,
                    network: w.network,
                    provider: w.provider,
                    verified_at: w.verified_at,
                })
                .collect(),
        },
    })
}

/// PATCH profile fields (display_name / username / bio). Runs in a
/// user-scoped transaction so RLS evaluates against this user.
pub async fn update_profile(
    state: &AppState,
    user_id: Uuid,
    req: &UpdateProfileRequest,
) -> Result<UserDto, AppError> {
    let pool = pool(state)?;
    let mut tx = crate::repositories::begin_user_tx(pool, user_id).await?;
    crate::repositories::auth::update_profile(
        &mut tx,
        user_id,
        req.display_name.as_deref(),
        req.username.as_deref(),
        req.bio.as_deref(),
    )
    .await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "profile update commit failed");
        AppError::Internal(anyhow::anyhow!("commit failed"))
    })?;
    get_me(state, user_id).await
}

pub async fn get_me(state: &AppState, user_id: Uuid) -> Result<UserDto, AppError> {
    let pool = pool(state)?;
    let (username, display_name) = repositories::auth::get_profile(pool, user_id)
        .await?
        .unwrap_or((None, None));
    let wallets = repositories::auth::list_wallets(pool, user_id).await?;
    Ok(UserDto {
        id: user_id,
        username,
        display_name,
        wallets: wallets
            .into_iter()
            .map(|w| WalletDto {
                address: w.address,
                network: w.network,
                provider: w.provider,
                verified_at: w.verified_at,
            })
            .collect(),
    })
}
