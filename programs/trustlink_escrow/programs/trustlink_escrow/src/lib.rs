pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("5wUfiHL5SnqWVJXWLohaz9E2Jon4NbhhnjqLfz1SQpwS");

#[program]
pub mod trustlink_escrow {
    use super::*;

    /// Create an escrow agreement PDA + token vault.
    /// `agreement_id`: first 16 bytes of the agreements-table UUID.
    /// `terms_hash`: SHA-256 of the canonical terms document (hex-decoded).
    pub fn initialize(
        ctx: Context<Initialize>,
        agreement_id: [u8; 16],
        terms_hash: [u8; 32],
        buyer: Pubkey,
        seller: Pubkey,
        total_amount: u64,
    ) -> Result<()> {
        crate::instructions::initialize::handle_initialize(
            ctx,
            agreement_id,
            terms_hash,
            buyer,
            seller,
            total_amount,
        )
    }

    /// Deposit tokens into the escrow vault (partial funding allowed).
    pub fn fund(ctx: Context<Fund>, amount: u64) -> Result<()> {
        crate::instructions::fund::handle_fund(ctx, amount)
    }

    /// Release `amount` of escrowed tokens to the seller (buyer-signed).
    pub fn release(ctx: Context<Release>, amount: u64) -> Result<()> {
        crate::instructions::release::handle_release(ctx, amount)
    }

    /// Cancel and refund the unreleased balance to the buyer.
    pub fn cancel(ctx: Context<Cancel>) -> Result<()> {
        crate::instructions::cancel::handle_cancel(ctx)
    }
}
