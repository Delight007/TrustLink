//! Solana integration: IDL loading, PDA derivation, instruction building,
//! transaction compilation, and JSON-RPC submission.
//!
//! The API prepares unsigned transactions; wallets sign them client-side.

mod idl;
pub mod instructions;
mod pda;
mod rpc;

pub use idl::ProgramIdl;
pub use rpc::{Blockhash, RpcClient};

use anyhow::{anyhow, Result};
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use solana_instruction::Instruction;
use solana_message::{Message, VersionedMessage};
use solana_pubkey::Pubkey;
use solana_transaction::versioned::VersionedTransaction;

/// Loaded program context: IDL + RPC endpoint for one cluster.
#[derive(Clone)]
pub struct SolanaContext {
    pub idl: ProgramIdl,
    pub rpc: RpcClient,
}

impl SolanaContext {
    /// Build an unsigned legacy transaction paying fees from `payer`,
    /// serialized as base64 for wallet signing. Returns tx base64.
    pub fn prepare_transaction(
        &self,
        payer: &Pubkey,
        instructions: Vec<Instruction>,
        blockhash: &str,
    ) -> Result<String> {
        let blockhash = blockhash
            .parse::<solana_hash::Hash>()
            .map_err(|_| anyhow!("invalid blockhash"))?;
        let message = Message::new_with_blockhash(&instructions, Some(payer), &blockhash);
        // Placeholder signatures: one per required signer, filled by the wallet.
        let num_sigs = message.header.num_required_signatures as usize;
        let tx = VersionedTransaction {
            signatures: vec![solana_signature::Signature::default(); num_sigs],
            message: VersionedMessage::Legacy(message),
        };
        let bytes = bincode::serialize(&tx).map_err(|e| anyhow!("tx serialize: {e}"))?;
        Ok(B64.encode(bytes))
    }

    /// Serialize a signed transaction to base64 for RPC submission.
    pub fn encode_signed_transaction(tx: &VersionedTransaction) -> Result<String> {
        let bytes = bincode::serialize(tx).map_err(|e| anyhow!("tx serialize: {e}"))?;
        Ok(B64.encode(bytes))
    }

    /// Decode a wallet-signed base64 transaction for RPC submission.
    pub fn decode_signed_transaction(tx_b64: &str) -> Result<VersionedTransaction> {
        let bytes = B64.decode(tx_b64).map_err(|_| anyhow!("invalid base64 transaction"))?;
        bincode::deserialize(&bytes).map_err(|e| anyhow!("invalid transaction encoding: {e}"))
    }
}
