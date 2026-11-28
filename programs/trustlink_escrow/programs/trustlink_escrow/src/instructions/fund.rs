use anchor_lang::prelude::*;
use anchor_spl::token::{transfer_checked, TransferChecked, Mint, Token, TokenAccount};

use crate::{constants::AGREEMENT_SEED, error::ErrorCode, state::*};

/// Deposit tokens into the escrow vault. May be called multiple times
/// (partial funding); status flips to Active on the first deposit.
#[derive(Accounts)]
pub struct Fund<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,

    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.agreement_id.as_ref()],
        bump = agreement.bump,
        has_one = buyer @ ErrorCode::NotBuyer,
        has_one = token_mint,
    )]
    pub agreement: Account<'info, Agreement>,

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

    pub token_mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
}

pub fn handle_fund(ctx: Context<Fund>, amount: u64) -> Result<()> {
    require!(amount > 0, ErrorCode::ZeroAmount);
    require!(
        ctx.accounts.agreement.status == AgreementStatus::Pending
            || ctx.accounts.agreement.status == AgreementStatus::Active,
        ErrorCode::InvalidStatus
    );

    let agreement = &mut ctx.accounts.agreement;
    agreement.funded_amount = agreement
        .funded_amount
        .checked_add(amount)
        .ok_or(ErrorCode::MathOverflow)?;
    if agreement.status == AgreementStatus::Pending {
        agreement.status = AgreementStatus::Active;
    }

    let decimals = ctx.accounts.token_mint.decimals;
    let cpi_accounts = TransferChecked {
        from: ctx.accounts.buyer_token_account.to_account_info(),
        mint: ctx.accounts.token_mint.to_account_info(),
        to: ctx.accounts.vault.to_account_info(),
        authority: ctx.accounts.buyer.to_account_info(),
    };
    let cpi_ctx = CpiContext::new(ctx.accounts.token_program.key(), cpi_accounts);
    transfer_checked(cpi_ctx, amount, decimals)?;

    msg!("Funded {} base units", amount);
    Ok(())
}
