use anchor_lang::prelude::*;
use anchor_spl::token::{transfer_checked, TransferChecked, Mint, Token, TokenAccount};

use crate::{constants::AGREEMENT_SEED, error::ErrorCode, state::*};

/// Cancel the agreement and refund the unreleased balance to the buyer.
/// Either party may cancel while the agreement is Pending or Active —
/// once Completed or Cancelled the state is terminal. Disputes will gate
/// this further when the dispute flow lands.
#[derive(Accounts)]
pub struct Cancel<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.agreement_id.as_ref()],
        bump = agreement.bump,
        has_one = token_mint,
        has_one = buyer,
    )]
    pub agreement: Account<'info, Agreement>,

    /// CHECK: buyer token account validated via associated-token constraint.
    #[account(
        mut,
        associated_token::mint = token_mint,
        associated_token::authority = buyer,
        associated_token::token_program = token_program
    )]
    pub buyer_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = token_mint,
        associated_token::authority = agreement,
        associated_token::token_program = token_program
    )]
    pub vault: Account<'info, TokenAccount>,

    /// The buyer pubkey recorded on the agreement.
    /// CHECK: read-only reference account, not modified.
    pub buyer: UncheckedAccount<'info>,

    pub token_mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
}

pub fn handle_cancel(ctx: Context<Cancel>) -> Result<()> {
    let agreement_info = ctx.accounts.agreement.to_account_info();
    let agreement = &mut ctx.accounts.agreement;
    require!(
        agreement.status == AgreementStatus::Pending
            || agreement.status == AgreementStatus::Active,
        ErrorCode::InvalidStatus
    );
    require!(
        ctx.accounts.signer.key() == agreement.buyer
            || ctx.accounts.signer.key() == agreement.seller,
        ErrorCode::NotAParty
    );

    let refund = agreement
        .funded_amount
        .checked_sub(agreement.released_amount)
        .ok_or(ErrorCode::MathOverflow)?;

    if refund > 0 {
        let bump = [agreement.bump];
        let signer_seeds: &[&[&[u8]]] = &[
            &[AGREEMENT_SEED, agreement.agreement_id.as_ref(), bump.as_slice()],
        ];
        let decimals = ctx.accounts.token_mint.decimals;
        let cpi_accounts = TransferChecked {
            from: ctx.accounts.vault.to_account_info(),
            mint: ctx.accounts.token_mint.to_account_info(),
            to: ctx.accounts.buyer_token_account.to_account_info(),
            authority: agreement_info,
        };
        let cpi_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.key(),
            cpi_accounts,
            signer_seeds,
        );
        transfer_checked(cpi_ctx, refund, decimals)?;
    }

    agreement.status = AgreementStatus::Cancelled;
    msg!("Agreement cancelled, refunded {} base units", refund);
    Ok(())
}
