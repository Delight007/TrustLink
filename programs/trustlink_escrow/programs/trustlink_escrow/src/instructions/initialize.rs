use anchor_lang::prelude::*;
use anchor_spl::associated_token::AssociatedToken;
use anchor_spl::token::{Mint, Token, TokenAccount};

use crate::{constants::AGREEMENT_SEED, error::ErrorCode, state::*};

/// Create an escrow agreement PDA and its token vault.
///
/// The PDA is seeded by the agreement UUID (first 16 bytes) so the API can
/// derive it deterministically. `terms_hash` binds the on-chain record to
/// the immutable terms document in `agreement_versions`.
#[derive(Accounts)]
#[instruction(agreement_id: [u8; 16])]
pub struct Initialize<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        init,
        payer = payer,
        space = 8 + Agreement::INIT_SPACE,
        seeds = [AGREEMENT_SEED, agreement_id.as_ref()],
        bump
    )]
    pub agreement: Account<'info, Agreement>,

    #[account(
        init,
        payer = payer,
        associated_token::mint = token_mint,
        associated_token::authority = agreement,
        associated_token::token_program = token_program
    )]
    pub vault: Account<'info, TokenAccount>,

    pub token_mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[allow(clippy::too_many_arguments)]
pub fn handle_initialize(
    ctx: Context<Initialize>,
    agreement_id: [u8; 16],
    terms_hash: [u8; 32],
    buyer: Pubkey,
    seller: Pubkey,
    total_amount: u64,
) -> Result<()> {
    require!(buyer != seller, ErrorCode::SameParty);
    require!(total_amount > 0, ErrorCode::ZeroTotal);
    // The creator (payer) must be one of the two parties.
    require!(
        ctx.accounts.payer.key() == buyer || ctx.accounts.payer.key() == seller,
        ErrorCode::NotAParty
    );

    let agreement = &mut ctx.accounts.agreement;
    agreement.agreement_id = agreement_id;
    agreement.terms_hash = terms_hash;
    agreement.buyer = buyer;
    agreement.seller = seller;
    agreement.token_mint = ctx.accounts.token_mint.key();
    agreement.total_amount = total_amount;
    agreement.funded_amount = 0;
    agreement.released_amount = 0;
    agreement.status = AgreementStatus::Pending;
    agreement.bump = ctx.bumps.agreement;

    msg!("Agreement initialized: {:?}", agreement_id);
    Ok(())
}
