//! Minimal parser for the Anchor IDL (spec 0.1.0) emitted by
//! `anchor idl build`. Only the fields needed to build instructions are
//! modeled; the IDL file remains the source of truth.

use std::collections::HashMap;
use std::path::Path;

use anyhow::{Context, Result};
use serde::Deserialize;
use solana_pubkey::Pubkey;

#[derive(Debug, Clone, Deserialize)]
pub struct Idl {
    pub address: String,
    #[serde(default)]
    pub instructions: Vec<IdlInstruction>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct IdlInstruction {
    pub name: String,
    pub discriminator: Vec<u8>,
    #[serde(default)]
    pub accounts: Vec<IdlAccount>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct IdlAccount {
    pub name: String,
    #[serde(default)]
    pub writable: bool,
    #[serde(default)]
    pub signer: bool,
    #[serde(default)]
    pub address: Option<String>,
}

#[derive(Clone)]
pub struct ProgramIdl {
    pub program_id: Pubkey,
    instructions: HashMap<String, IdlInstruction>,
}

impl ProgramIdl {
    pub fn load(path: &Path) -> Result<Self> {
        let raw = std::fs::read_to_string(path)
            .with_context(|| format!("failed to read IDL at {}", path.display()))?;
        let idl: Idl = serde_json::from_str(&raw).context("failed to parse IDL JSON")?;
        let program_id = idl
            .address
            .parse::<Pubkey>()
            .context("IDL address is not a valid pubkey")?;
        let instructions = idl
            .instructions
            .into_iter()
            .map(|ix| (ix.name.clone(), ix))
            .collect();
        Ok(Self {
            program_id,
            instructions,
        })
    }

    /// Iterate account metas `(name, writable, signer, const_address)` for an instruction.
    pub fn accounts<'a>(
        &'a self,
        name: &str,
    ) -> Result<impl Iterator<Item = &'a IdlAccount> + 'a> {
        self.instructions
            .get(name)
            .map(|ix| ix.accounts.iter())
            .ok_or_else(|| anyhow::anyhow!("instruction '{name}' not found in IDL"))
    }

    pub fn discriminator(&self, name: &str) -> Result<[u8; 8]> {
        let ix = self
            .instructions
            .get(name)
            .ok_or_else(|| anyhow::anyhow!("instruction '{name}' not found in IDL"))?;
        let bytes: [u8; 8] = ix
            .discriminator
            .as_slice()
            .try_into()
            .map_err(|_| anyhow::anyhow!("bad discriminator length for '{name}'"))?;
        Ok(bytes)
    }
}
