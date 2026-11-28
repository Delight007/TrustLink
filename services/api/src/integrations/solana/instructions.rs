//! Instruction builders for the trustlink_escrow program.
//!
//! Account metas (names, order, writable/signer flags) come from the IDL;
//! callers supply values via a name→pubkey map. PDAs and ATAs are derived
//! here so callers only deal with parties, mint, and amounts.

use std::collections::HashMap;

use anyhow::{anyhow, Result};
use solana_instruction::{AccountMeta, Instruction};
use solana_pubkey::Pubkey;

use super::idl::ProgramIdl;
use super::pda;

fn metas(
    idl: &ProgramIdl,
    name: &str,
    accounts: &HashMap<String, Pubkey>,
) -> Result<Vec<AccountMeta>> {
    let mut out = Vec::new();
    for acct in idl.accounts(name)? {
        let key = if let Some(addr) = &acct.address {
            addr.parse::<Pubkey>()
                .map_err(|_| anyhow!("bad const address for account '{}'", acct.name))?
        } else {
            *accounts.get(&acct.name).ok_or_else(|| {
                anyhow!("missing account '{}' for instruction '{}'", acct.name, name)
            })?
        };
        out.push(if acct.writable {
            AccountMeta::new(key, acct.signer)
        } else {
            AccountMeta::new_readonly(key, acct.signer)
        });
    }
    Ok(out)
}

fn build(
    idl: &ProgramIdl,
    name: &str,
    accounts: HashMap<String, Pubkey>,
    args: Vec<u8>,
) -> Result<Instruction> {
    let mut data = idl.discriminator(name)?.to_vec();
    data.extend_from_slice(&args);
    Ok(Instruction {
        program_id: idl.program_id,
        accounts: metas(idl, name, &accounts)?,
        data,
    })
}

fn push_u64(buf: &mut Vec<u8>, v: u64) {
    buf.extend_from_slice(&v.to_le_bytes());
}
fn push_bytes<const N: usize>(buf: &mut Vec<u8>, b: &[u8; N]) {
    buf.extend_from_slice(b);
}
fn push_pubkey(buf: &mut Vec<u8>, k: &Pubkey) {
    buf.extend_from_slice(k.as_ref());
}

fn acct_map(entries: &[(&str, Pubkey)]) -> HashMap<String, Pubkey> {
    entries.iter().map(|(k, v)| (k.to_string(), *v)).collect()
}

/// Shared account set for fund/release/cancel.
struct Parties {
    signer: Pubkey,
    agreement_id: [u8; 16],
    buyer: Pubkey,
    seller: Pubkey,
    mint: Pubkey,
}

impl Parties {
    fn base(&self, idl: &ProgramIdl) -> HashMap<String, Pubkey> {
        let agreement = pda::agreement_pda(&idl.program_id, &self.agreement_id);
        acct_map(&[
            ("agreement", agreement),
            ("token_mint", self.mint),
            ("vault", pda::ata(&agreement, &self.mint)),
        ])
    }
}

/// initialize(agreement_id, terms_hash, buyer, seller, total_amount)
/// `payer` must equal buyer or seller (enforced on-chain).
pub fn initialize(
    idl: &ProgramIdl,
    payer: &Pubkey,
    agreement_id: &[u8; 16],
    terms_hash: &[u8; 32],
    buyer: &Pubkey,
    seller: &Pubkey,
    mint: &Pubkey,
    total_amount: u64,
) -> Result<Instruction> {
    let agreement = pda::agreement_pda(&idl.program_id, agreement_id);
    let mut accounts = acct_map(&[
        ("payer", *payer),
        ("agreement", agreement),
        ("vault", pda::ata(&agreement, mint)),
        ("token_mint", *mint),
    ]);
    // fund/release/cancel reuse `buyer`/`seller` names only where needed.
    accounts.insert("buyer".into(), *buyer);
    accounts.insert("seller".into(), *seller);

    let mut args = Vec::new();
    push_bytes(&mut args, agreement_id);
    push_bytes(&mut args, terms_hash);
    push_pubkey(&mut args, buyer);
    push_pubkey(&mut args, seller);
    push_u64(&mut args, total_amount);
    build(idl, "initialize", accounts, args)
}

/// fund(amount) — buyer-signed deposit into the vault.
pub fn fund(
    idl: &ProgramIdl,
    buyer: &Pubkey,
    agreement_id: &[u8; 16],
    mint: &Pubkey,
    amount: u64,
) -> Result<Instruction> {
    let mut accounts = acct_map(&[("buyer", *buyer), ("token_mint", *mint)]);
    accounts.extend(Parties {
        signer: *buyer,
        agreement_id: *agreement_id,
        buyer: *buyer,
        seller: Pubkey::default(),
        mint: *mint,
    }
    .base(idl));
    accounts.insert(
        "buyer_token_account".into(),
        pda::ata(buyer, mint),
    );

    let mut args = Vec::new();
    push_u64(&mut args, amount);
    build(idl, "fund", accounts, args)
}

/// release(amount) — buyer-signed payout to the seller.
pub fn release(
    idl: &ProgramIdl,
    buyer: &Pubkey,
    agreement_id: &[u8; 16],
    seller: &Pubkey,
    mint: &Pubkey,
    amount: u64,
) -> Result<Instruction> {
    let agreement = pda::agreement_pda(&idl.program_id, agreement_id);
    let mut accounts = acct_map(&[
        ("buyer", *buyer),
        ("seller", *seller),
        ("token_mint", *mint),
        ("agreement", agreement),
        ("vault", pda::ata(&agreement, mint)),
        ("seller_token_account", pda::ata(seller, mint)),
    ]);
    let _ = &mut accounts;

    let mut args = Vec::new();
    push_u64(&mut args, amount);
    build(idl, "release", accounts, args)
}

/// cancel() — either party; refunds the unreleased balance to the buyer.
pub fn cancel(
    idl: &ProgramIdl,
    signer: &Pubkey,
    agreement_id: &[u8; 16],
    buyer: &Pubkey,
    mint: &Pubkey,
) -> Result<Instruction> {
    let agreement = pda::agreement_pda(&idl.program_id, agreement_id);
    let accounts = acct_map(&[
        ("signer", *signer),
        ("buyer", *buyer),
        ("token_mint", *mint),
        ("agreement", agreement),
        ("vault", pda::ata(&agreement, mint)),
        ("buyer_token_account", pda::ata(buyer, mint)),
    ]);
    build(idl, "cancel", accounts, Vec::new())
}
