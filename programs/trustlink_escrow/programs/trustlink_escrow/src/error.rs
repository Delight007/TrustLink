use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Signer is not a party to this agreement")]
    NotAParty,
    #[msg("Only the buyer can fund or release this agreement")]
    NotBuyer,
    #[msg("Agreement is not in a state that allows this action")]
    InvalidStatus,
    #[msg("Amount must be greater than zero")]
    ZeroAmount,
    #[msg("Amount exceeds the funded balance")]
    InsufficientFunds,
    #[msg("Buyer and seller must be different accounts")]
    SameParty,
    #[msg("Total amount must be greater than zero")]
    ZeroTotal,
    #[msg("Arithmetic overflow")]
    MathOverflow,
}
