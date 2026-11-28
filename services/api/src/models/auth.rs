use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

// ---------- requests ----------

#[derive(Debug, Deserialize)]
pub struct ChallengeRequest {
    /// Base58-encoded Solana wallet address (ed25519 public key).
    pub wallet_address: String,
    /// Optional cluster override; defaults to configured network.
    pub network: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct VerifyRequest {
    pub challenge_id: Uuid,
    /// Base58-encoded ed25519 signature over the exact challenge message.
    pub signature: String,
}

// ---------- responses ----------

#[derive(Debug, Serialize)]
pub struct ChallengeResponse {
    pub challenge_id: Uuid,
    pub nonce: String,
    pub message: String,
    pub expires_at: DateTime<Utc>,
}

#[derive(Debug, Serialize)]
pub struct VerifyResponse {
    pub token: String,
    pub token_type: &'static str,
    pub expires_at: DateTime<Utc>,
    pub user: UserDto,
}

#[derive(Debug, Deserialize)]
pub struct UpdateProfileRequest {
    pub display_name: Option<String>,
    pub username: Option<String>,
    pub bio: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct UserDto {
    pub id: Uuid,
    pub username: Option<String>,
    pub display_name: Option<String>,
    pub wallets: Vec<WalletDto>,
}

#[derive(Debug, Serialize)]
pub struct WalletDto {
    pub address: String,
    pub network: String,
    pub provider: Option<String>,
    pub verified_at: Option<DateTime<Utc>>,
}

// ---------- internal rows ----------

#[derive(Debug, sqlx::FromRow)]
pub struct ChallengeRow {
    pub id: Uuid,
    pub wallet_address: String,
    pub network: String,
    pub nonce: String,
    pub message: String,
    pub expires_at: DateTime<Utc>,
    pub consumed_at: Option<DateTime<Utc>>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct WalletRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub address: String,
    pub network: String,
    pub provider: Option<String>,
    pub verified_at: Option<DateTime<Utc>>,
}
