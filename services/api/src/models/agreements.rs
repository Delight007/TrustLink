use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use uuid::Uuid;

// ---------- requests ----------

#[derive(Debug, Deserialize)]
pub struct CreateAgreementRequest {
    pub title: String,
    pub description: Option<String>,
    /// Base58-encoded SPL token mint.
    pub token_mint: String,
    pub token_decimals: i16,
    /// Total escrow amount in base units (> 0).
    pub amount_base_units: i64,
    /// Caller's role in the agreement; the counterparty gets the other role.
    pub my_role: ParticipantRole,
    /// Counterparty's Solana wallet address (base58 ed25519 pubkey).
    pub counterparty_wallet: String,
    /// Optional cluster override; defaults to configured network.
    pub network: Option<String>,
    /// Escrow release schedule. Amounts must sum to amount_base_units.
    pub milestones: Vec<MilestoneInput>,
}

#[derive(Debug, Deserialize)]
pub struct MilestoneInput {
    pub title: String,
    pub description: Option<String>,
    pub amount_base_units: i64,
    pub deadline: Option<DateTime<Utc>>,
}

/// POST /agreements/{id}/request-changes — invitee asks the creator to
/// revise terms before accepting.
#[derive(Debug, Deserialize)]
pub struct RequestChangesRequest {
    pub note: Option<String>,
}

/// POST /agreements/{id}/revise — creator replaces the terms of a
/// changes_requested agreement and resends the invitation.
#[derive(Debug, Deserialize)]
pub struct ReviseAgreementRequest {
    pub title: String,
    pub description: Option<String>,
    pub token_mint: String,
    pub token_decimals: i16,
    pub amount_base_units: i64,
    pub milestones: Vec<MilestoneInput>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ParticipantRole {
    Buyer,
    Seller,
}

impl ParticipantRole {
    pub fn opposite(self) -> Self {
        match self {
            ParticipantRole::Buyer => ParticipantRole::Seller,
            ParticipantRole::Seller => ParticipantRole::Buyer,
        }
    }
}

// ---------- responses ----------

#[derive(Debug, Serialize)]
pub struct AgreementDto {
    pub id: Uuid,
    pub creator_id: Uuid,
    pub title: String,
    pub description: Option<String>,
    pub status: String,
    pub network: String,
    pub token_mint: String,
    pub token_decimals: i16,
    pub amount_base_units: i64,
    pub terms_version: i32,
    pub change_request_note: Option<String>,
    pub my_role: ParticipantRole,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize)]
pub struct AgreementDetailDto {
    #[serde(flatten)]
    pub agreement: AgreementDto,
    pub terms: Value,
    pub terms_hash: String,
    pub participants: Vec<ParticipantDto>,
    pub milestones: Vec<MilestoneDto>,
}

#[derive(Debug, Serialize)]
pub struct ParticipantDto {
    pub user_id: Uuid,
    pub role: ParticipantRole,
    pub invitation_status: String,
    pub is_me: bool,
    pub wallet_address: Option<String>,
    pub accepted_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize)]
pub struct MilestoneDto {
    pub id: Uuid,
    pub position: i32,
    pub title: String,
    pub description: Option<String>,
    pub amount_base_units: i64,
    pub deadline: Option<DateTime<Utc>>,
    pub status: String,
}

// ---------- internal rows ----------

#[derive(Debug, sqlx::FromRow)]
pub struct AgreementRow {
    pub id: Uuid,
    pub creator_id: Uuid,
    pub title: String,
    pub description: Option<String>,
    pub status: String,
    pub network: String,
    pub token_mint: String,
    pub token_decimals: i16,
    pub amount_base_units: i64,
    pub terms_version: i32,
    pub change_request_note: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct ParticipantRow {
    pub id: Uuid,
    pub agreement_id: Uuid,
    pub user_id: Uuid,
    pub role: String,
    pub invitation_status: String,
    pub accepted_at: Option<DateTime<Utc>>,
}

#[derive(Debug, sqlx::FromRow)]
pub struct MilestoneRow {
    pub id: Uuid,
    pub agreement_id: Uuid,
    pub position: i32,
    pub title: String,
    pub description: Option<String>,
    pub amount_base_units: i64,
    pub deadline: Option<DateTime<Utc>>,
    pub status: String,
}
