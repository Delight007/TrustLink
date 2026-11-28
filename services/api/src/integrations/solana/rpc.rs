//! Minimal Solana JSON-RPC client (reqwest). Only the methods needed for
//! the escrow flow are implemented.

use anyhow::{anyhow, Context, Result};
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use serde_json::{json, Value};
use solana_pubkey::Pubkey;

#[derive(Clone)]
pub struct RpcClient {
    url: String,
    http: reqwest::Client,
}

#[derive(Debug)]
pub struct Blockhash {
    pub blockhash: String,
    pub last_valid_block_height: u64,
}

impl RpcClient {
    pub fn new(url: String) -> Self {
        Self {
            url,
            http: reqwest::Client::new(),
        }
    }

    async fn call(&self, method: &str, params: Value) -> Result<Value> {
        let body = json!({
            "jsonrpc": "2.0",
            "id": 1,
            "method": method,
            "params": params,
        });
        let resp = self
            .http
            .post(&self.url)
            .json(&body)
            .send()
            .await
            .context("RPC request failed")?;
        let v: Value = resp.json().await.context("RPC response parse failed")?;
        if let Some(err) = v.get("error") {
            return Err(anyhow!("RPC error: {err}"));
        }
        Ok(v["result"].clone())
    }

    pub async fn get_latest_blockhash(&self) -> Result<Blockhash> {
        let r = self
            .call("getLatestBlockhash", json!([{ "commitment": "confirmed" }]))
            .await?;
        Ok(Blockhash {
            blockhash: r["value"]["blockhash"]
                .as_str()
                .ok_or_else(|| anyhow!("missing blockhash"))?
                .to_string(),
            last_valid_block_height: r["value"]["lastValidBlockHeight"]
                .as_u64()
                .ok_or_else(|| anyhow!("missing lastValidBlockHeight"))?,
        })
    }

    /// Submit a base64-encoded signed transaction; returns the signature.
    pub async fn send_transaction(&self, tx_base64: &str) -> Result<String> {
        let r = self
            .call(
                "sendTransaction",
                json!([tx_base64, {
                    "encoding": "base64",
                    "skipPreflight": false,
                    "preflightCommitment": "confirmed",
                }]),
            )
            .await?;
        r.as_str()
            .map(str::to_string)
            .ok_or_else(|| anyhow!("missing signature in sendTransaction result"))
    }

    /// Confirmation status for a signature: "processed" | "confirmed" |
    /// "finalized" | "not_found".
    pub async fn signature_status(&self, signature: &str) -> Result<String> {
        let r = self
            .call(
                "getSignatureStatuses",
                json!([[signature], { "searchTransactionHistory": true }]),
            )
            .await?;
        let status = &r["value"][0];
        if status.is_null() {
            return Ok("not_found".into());
        }
        if status["err"].is_object() {
            return Ok("failed".into());
        }
        if status["confirmationStatus"].as_str() == Some("finalized") {
            return Ok("finalized".into());
        }
        Ok("confirmed".into())
    }

    /// Fetch and deserialize an account's raw data (base64).
    pub async fn get_account_data(&self, pubkey: &Pubkey) -> Result<Vec<u8>> {
        let r = self
            .call(
                "getAccountInfo",
                json!([pubkey.to_string(), { "encoding": "base64" }]),
            )
            .await?;
        let b64 = r["value"]["data"][0]
            .as_str()
            .ok_or_else(|| anyhow!("account not found or no data"))?;
        B64.decode(b64).context("account data decode failed")
    }
}
