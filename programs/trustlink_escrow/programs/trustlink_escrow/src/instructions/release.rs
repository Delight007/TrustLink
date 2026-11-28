use anchor_lang::prelude::*;
use anchor_spl::token::{transfer_checked, TransferChecked, Mint, Token, TokenAccount};

use crate::{constants::AGREEMENT_SEED, error::ErrorCode, state::*};

/// Release `amount` of escrowed tokens to the seller. Signed by the buyer
/// (who approves milestone completion off-chain); the program enforces
/// that cumulative releases never exceed the funded balance.
#[derive(Accounts)]
pub struct Release<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,

    #[account(
        mut,
        seeds = [AGREEMENT_SEED, agreement.agreement_id.as_ref()],
        bump = agreement.bump,
        has_one = buyer @ ErrorCode::NotBuyer,
        has_one = token_mint,
        has_one = seller,
    )]
    pub agreement: Account<'info, Agreement>,

    /// CHECK: validated by `has_one = seller` on the agreement account.
    #[account(
        mut,
        associated_token::mint = token_mint,
        associated_token::authority = seller,
        associated_token::token_program = token_program
    )]
    pub seller_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = token_mint,
        associated_token::authority = agreement,
        associated_token::token_program = token_program
    )]
    pub vault: Account<'info, TokenAccount>,

    /// The seller pubkey recorded on the agreement.
    /// CHECK: read-only reference account, not modified.
    pub seller: UncheckedAccount<'info>,

    pub token_mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
}

pub fn handle_release(ctx: Context<Release>, amount: u64) -> Result<()> {
    require!(amount > 0, ErrorCode::ZeroAmount);
    let agreement_info = ctx.accounts.agreement.to_account_info();
    let agreement = &mut ctx.accounts.agreement;
    require!(
        agreement.status == AgreementStatus::Active,
        ErrorCode::InvalidStatus
    );

    let releasable = agreement
        .funded_amount
        .checked_sub(agreement.released_amount)
        .ok_or(ErrorCode::MathOverflow)?;
    require!(amount <= releasable, ErrorCode::InsufficientFunds);

    agreement.released_amount = agreement
        .released_amount
        .checked_add(amount)
        .ok_or(ErrorCode::MathOverflow)?;
    if agreement.released_amount == agreement.funded_amount {
        agreement.status = AgreementStatus::Completed;
    }

    let bump = [agreement.bump];
    let signer_seeds: &[&[&[u8]]] = &[
        &[AGREEMENT_SEED, agreement.agreement_id.as_ref(), bump.as_slice()],
    ];

    let decimals = ctx.accounts.token_mint.decimals;
    let cpi_accounts = TransferChecked {
        from: ctx.accounts.vault.to_account_info(),
        mint: ctx.accounts.token_mint.to_account_info(),
        to: ctx.accounts.seller_token_account.to_account_info(),
        authority: agreement_info,
    };
    let cpi_ctx = CpiContext::new_with_signer(
        ctx.accounts.token_program.key(),
        cpi_accounts,
        signer_seeds,
    );
    transfer_checked(cpi_ctx, amount, decimals)?;

    msg!("Released {} base units to seller", amount);
    Ok(())
}
