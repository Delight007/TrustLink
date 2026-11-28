//! PDA and Associated Token Account derivation for the escrow program.

use solana_pubkey::Pubkey;

pub const AGREEMENT_SEED: &[u8] = b"agreement";
pub const TOKEN_PROGRAM_ID: Pubkey =
    Pubkey::from_str_const("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
pub const ATA_PROGRAM_ID: Pubkey =
    Pubkey::from_str_const("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL");
pub const SYSTEM_PROGRAM_ID: Pubkey =
    Pubkey::from_str_const("11111111111111111111111111111111");

pub fn find_pda<const N: usize>(seeds: &[&[u8]; N], program_id: &Pubkey) -> (Pubkey, u8) {
    Pubkey::derive_program_address(seeds, program_id)
        .expect("PDA derivation failed for valid seeds")
}

/// Agreement PDA: seeds = [b"agreement", agreement_id].
pub fn agreement_pda(program_id: &Pubkey, agreement_id: &[u8; 16]) -> Pubkey {
    find_pda(&[AGREEMENT_SEED, agreement_id.as_slice()], program_id).0
}

/// SPL token account PDA: seeds = [owner, token_program, mint] under the ATA program.
pub fn ata(owner: &Pubkey, mint: &Pubkey) -> Pubkey {
    find_pda(
        &[owner.as_ref(), TOKEN_PROGRAM_ID.as_ref(), mint.as_ref()],
        &ATA_PROGRAM_ID,
    )
    .0
}
