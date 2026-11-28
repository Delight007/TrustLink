use anchor_lang::prelude::*;

/// On-chain escrow agreement state.
///
/// `agreement_id` is the first 16 bytes of the TrustLink agreements-table
/// UUID; `terms_hash` is the SHA-256 of the canonical terms document stored
/// in `agreement_versions` — the API verifies this hash matches before
/// submitting `initialize`, binding the chain state to the DB record.
#[account]
#[derive(InitSpace)]
pub struct Agreement {
    pub agreement_id: [u8; 16],
    pub terms_hash: [u8; 32],
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub token_mint: Pubkey,
    /// Total escrowed amount in base units (must equal sum of milestones).
    pub total_amount: u64,
    pub funded_amount: u64,
    pub released_amount: u64,
    pub status: AgreementStatus,
    pub bump: u8,
}

#[derive(
    AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, Debug, InitSpace,
)]
pub enum AgreementStatus {
    /// Created, not yet funded.
    Pending,
    /// Funds deposited into the vault.
    Active,
    /// Fully released to the seller.
    Completed,
    /// Cancelled; remaining funds refunded to the buyer.
    Cancelled,
    /// Frozen pending dispute resolution (added with dispute flow).
    Disputed,
}
