//! Escrow transaction preparation and submission.
//!
//! The API builds unsigned transactions from agreement state; the wallet
//! signs them client-side; the API submits the signed transaction and the
//! Anchor program remains the final authority on-chain.

use solana_pubkey::Pubkey;
use uuid::Uuid;

use crate::errors::AppError;
use crate::integrations::solana::SolanaContext;
use crate::models::agreements::ParticipantRole;
use crate::state::AppState;

#[derive(Debug, serde::Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum EscrowAction {
    Initialize,
    Fund,
    Release,
    Cancel,
}

#[derive(Debug, serde::Deserialize)]
pub struct PrepareEscrowRequest {
    pub action: EscrowAction,
    /// Required for fund/release; ignored otherwise.
    pub amount_base_units: Option<i64>,
}

#[derive(Debug, serde::Serialize)]
pub struct PrepareEscrowResponse {
    pub action: &'static str,
    /// Base64 unsigned transaction for the wallet to sign.
    pub transaction: String,
    pub blockhash: String,
    pub last_valid_block_height: u64,
    pub fee_payer: String,
}

#[derive(Debug, serde::Deserialize)]
pub struct SubmitEscrowRequest {
    /// Base64 wallet-signed transaction.
    pub transaction: String,
    /// The escrow action this transaction performs — recorded for state
    /// derivation. Must match the action used at prepare time.
    pub action: Option<String>,
}

#[derive(Debug, serde::Serialize)]
pub struct SubmitEscrowResponse {
    pub signature: String,
}

fn pool(state: &AppState) -> Result<&sqlx::PgPool, AppError> {
    state
        .db
        .as_ref()
        .ok_or_else(|| AppError::Internal(anyhow::anyhow!("database not configured")))
}

fn solana(state: &AppState) -> Result<&SolanaContext, AppError> {
    state.solana.as_ref().ok_or_else(|| {
        AppError::Internal(anyhow::anyhow!("solana not configured (SOLANA_RPC_URL / IDL)"))
    })
}

fn parse_pubkey(s: &str, what: &str) -> Result<Pubkey, AppError> {
    s.trim()
        .parse::<Pubkey>()
        .map_err(|_| AppError::Validation(format!("invalid {what} pubkey")))
}

fn wallet_of(
    detail: &crate::models::agreements::AgreementDetailDto,
    role: ParticipantRole,
) -> Result<Pubkey, AppError> {
    detail
        .participants
        .iter()
        .find(|p| p.role == role)
        .and_then(|p| p.wallet_address.as_deref())
        .ok_or_else(|| AppError::Conflict(format!("{role:?} participant has no wallet")))
        .and_then(|w| parse_pubkey(w, "participant"))
}

fn my_wallet(detail: &crate::models::agreements::AgreementDetailDto) -> Result<Pubkey, AppError> {
    detail
        .participants
        .iter()
        .find(|p| p.is_me)
        .and_then(|p| p.wallet_address.as_deref())
        .ok_or_else(|| AppError::Conflict("caller has no linked wallet".into()))
        .and_then(|w| parse_pubkey(w, "caller"))
}

fn mint(detail: &crate::models::agreements::AgreementDetailDto) -> Result<Pubkey, AppError> {
    parse_pubkey(&detail.agreement.token_mint, "token mint")
}

fn amount(req_amount: Option<i64>, needed: bool) -> Result<u64, AppError> {
    match req_amount {
        Some(v) if v > 0 => Ok(v as u64),
        _ if needed => Err(AppError::Validation("amount_base_units must be positive".into())),
        _ => Ok(0),
    }
}

fn terms_hash_bytes(hex: &str) -> Result<[u8; 32], AppError> {
    let bytes = hex::decode(hex.trim())
        .map_err(|_| AppError::Internal(anyhow::anyhow!("corrupt terms_hash in DB")))?;
    bytes
        .as_slice()
        .try_into()
        .map_err(|_| AppError::Internal(anyhow::anyhow!("terms_hash is not 32 bytes")))
}

/// POST /agreements/{id}/escrow/prepare — build an unsigned tx for the
/// requested program instruction using current agreement state.
pub async fn prepare_escrow_transaction(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
    req: &PrepareEscrowRequest,
) -> Result<PrepareEscrowResponse, AppError> {
    let ctx = solana(state)?;
    let detail = super::agreements::get_agreement(state, user_id, agreement_id).await?;

    let agreement_uuid_bytes: [u8; 16] = *agreement_id.as_bytes();
    let mint = mint(&detail)?;
    let buyer = wallet_of(&detail, ParticipantRole::Buyer)?;
    let seller = wallet_of(&detail, ParticipantRole::Seller)?;
    let me = my_wallet(&detail)?;

    let instruction = match req.action {
        EscrowAction::Initialize => {
            // Only the creator-side party that will pay may initialize;
            // on-chain rule: payer must be buyer or seller.
            crate::integrations::solana::instructions::initialize(
                &ctx.idl,
                &me,
                &agreement_uuid_bytes,
                &terms_hash_bytes(&detail.terms_hash)?,
                &buyer,
                &seller,
                &mint,
                detail.agreement.amount_base_units as u64,
            )
            .map_err(|e| AppError::Internal(anyhow::anyhow!("ix build: {e}")))?
        }
        EscrowAction::Fund => {
            if detail.agreement.my_role != ParticipantRole::Buyer {
                return Err(AppError::Forbidden);
            }
            crate::integrations::solana::instructions::fund(
                &ctx.idl,
                &buyer,
                &agreement_uuid_bytes,
                &mint,
                amount(req.amount_base_units, true)?,
            )
            .map_err(|e| AppError::Internal(anyhow::anyhow!("ix build: {e}")))?
        }
        EscrowAction::Release => {
            if detail.agreement.my_role != ParticipantRole::Buyer {
                return Err(AppError::Forbidden);
            }
            crate::integrations::solana::instructions::release(
                &ctx.idl,
                &buyer,
                &agreement_uuid_bytes,
                &seller,
                &mint,
                amount(req.amount_base_units, true)?,
            )
            .map_err(|e| AppError::Internal(anyhow::anyhow!("ix build: {e}")))?
        }
        EscrowAction::Cancel => crate::integrations::solana::instructions::cancel(
            &ctx.idl,
            &me,
            &agreement_uuid_bytes,
            &buyer,
            &mint,
        )
        .map_err(|e| AppError::Internal(anyhow::anyhow!("ix build: {e}")))?,
    };

    let bh = ctx.rpc.get_latest_blockhash().await?;
    let payer = match req.action {
        EscrowAction::Initialize | EscrowAction::Cancel => me,
        _ => buyer,
    };
    let tx = ctx
        .prepare_transaction(&payer, vec![instruction], &bh.blockhash)
        .map_err(|e| AppError::Internal(anyhow::anyhow!("tx build: {e}")))?;

    let action_name = match req.action {
        EscrowAction::Initialize => "initialize",
        EscrowAction::Fund => "fund",
        EscrowAction::Release => "release",
        EscrowAction::Cancel => "cancel",
    };
    Ok(PrepareEscrowResponse {
        action: action_name,
        transaction: tx,
        blockhash: bh.blockhash,
        last_valid_block_height: bh.last_valid_block_height,
        fee_payer: payer.to_string(),
    })
}

/// POST /agreements/{id}/escrow/submit — relay a signed transaction to RPC
/// and persist it so the agreement's escrow state advances.
/// On-chain confirmation is verified in M6; state is recorded optimistically
/// once the tx is accepted by the network.
pub async fn submit_escrow_transaction(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
    req: &SubmitEscrowRequest,
) -> Result<SubmitEscrowResponse, AppError> {
    let ctx = solana(state)?;
    let tx = SolanaContext::decode_signed_transaction(&req.transaction)
        .map_err(|e| AppError::Validation(format!("invalid transaction: {e}")))?;
    let tx_b64 = SolanaContext::encode_signed_transaction(&tx)
        .map_err(|e| AppError::Internal(anyhow::anyhow!("tx encode: {e}")))?;
    let signature = ctx.rpc.send_transaction(&tx_b64).await?;

    let network = std::env::var("SOLANA_NETWORK").unwrap_or_else(|_| "devnet".into());
    // Only record when the caller identifies the action — a wrong guess
    // would corrupt the derived escrow state.
    if let Some(action) = req.action.as_deref() {
        if matches!(
            action,
            "initialize" | "fund" | "release" | "cancel" | "refund"
        ) {
            let mut db_tx =
                crate::repositories::begin_user_tx(pool(state)?, user_id).await?;
            crate::repositories::escrow::record_escrow_transaction(
                &mut db_tx,
                agreement_id,
                &signature,
                action,
                &network,
            )
            .await?;
            db_tx.commit().await.map_err(|e| {
                tracing::error!(error = %e, "failed to commit escrow record");
                AppError::Internal(anyhow::anyhow!("database error"))
            })?;
        } else {
            tracing::warn!(action, "unknown escrow action; state not recorded");
        }
    }

    Ok(SubmitEscrowResponse { signature })
}

/// GET /agreements/{id}/escrow/state — lifecycle flags for UI gating.
pub async fn get_escrow_state(
    state: &AppState,
    user_id: Uuid,
    agreement_id: Uuid,
) -> Result<crate::repositories::escrow::EscrowStateDto, AppError> {
    // Participant check via existing agreement read (RLS enforced).
    super::agreements::get_agreement(state, user_id, agreement_id).await?;
    let mut tx = crate::repositories::begin_user_tx(pool(state)?, user_id).await?;
    let s = crate::repositories::escrow::escrow_state(&mut tx, agreement_id).await?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit escrow state read");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(s)
}
