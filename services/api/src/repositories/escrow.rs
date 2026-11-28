//! Escrow transaction persistence — records signed-tx submissions and
//! derives the per-agreement escrow lifecycle state for the API/UI.

use sqlx::{postgres::Postgres, Transaction};
use uuid::Uuid;

use crate::errors::AppError;

/// Record a submitted escrow transaction. Idempotent on
/// (signature, network) — a retried submit is a no-op.
pub async fn record_escrow_transaction(
    tx: &mut Transaction<'_, Postgres>,
    agreement_id: Uuid,
    signature: &str,
    action: &str,
    network: &str,
) -> Result<(), AppError> {
    sqlx::query(
        "insert into escrow_transactions (agreement_id, signature, action, network)
         values ($1, $2, $3::escrow_tx_action, $4)
         on conflict (signature, network) do nothing",
    )
    .bind(agreement_id)
    .bind(signature)
    .bind(action)
    .bind(network)
    .execute(&mut **tx)
    .await
    .map_err(|e| {
        tracing::error!(error = %e, "failed to record escrow transaction");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(())
}

/// Lifecycle flags derived from recorded escrow transactions.
#[derive(Debug, serde::Serialize)]
pub struct EscrowStateDto {
    pub initialized: bool,
    pub funded: bool,
    pub released: bool,
    pub cancelled: bool,
}

/// Compute escrow state for an agreement the caller participates in.
/// RLS on escrow_transactions scopes rows to participants.
pub async fn escrow_state(
    tx: &mut Transaction<'_, Postgres>,
    agreement_id: Uuid,
) -> Result<EscrowStateDto, AppError> {
    let rows: Vec<(String,)> = sqlx::query_as(
        "select action::text from escrow_transactions
         where agreement_id = $1",
    )
    .bind(agreement_id)
    .fetch_all(&mut **tx)
    .await
    .map_err(|e| {
        tracing::error!(error = %e, "failed to load escrow state");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;

    let mut state = EscrowStateDto {
        initialized: false,
        funded: false,
        released: false,
        cancelled: false,
    };
    for (action,) in rows {
        match action.as_str() {
            "initialize" => state.initialized = true,
            "fund" => state.funded = true,
            "release" => state.released = true,
            "cancel" | "refund" => state.cancelled = true,
            _ => {}
        }
    }
    Ok(state)
}
