pub mod agreements;
pub mod auth;
pub mod escrow;
pub mod tradeguard;

use sqlx::{postgres::Postgres, PgPool, Transaction};
use uuid::Uuid;

use crate::errors::AppError;

/// Begin a transaction scoped to a user: sets the transaction-local
/// `app.user_id` GUC so RLS policies evaluate against this user.
/// The setting dies with the transaction — no leakage across pool
/// connections.
pub async fn begin_user_tx(
    pool: &PgPool,
    user_id: Uuid,
) -> Result<Transaction<'_, Postgres>, AppError> {
    let mut tx = pool.begin().await.map_err(|e| {
        tracing::error!(error = %e, "failed to begin transaction");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    sqlx::query("select set_config('app.user_id', $1, true)")
        .bind(user_id.to_string())
        .execute(&mut *tx)
        .await
        .map_err(|e| {
            tracing::error!(error = %e, "failed to set app.user_id");
            AppError::Internal(anyhow::anyhow!("database error"))
        })?;
    Ok(tx)
}
