use chrono::{DateTime, Utc};
use uuid::Uuid;

use crate::errors::AppError;
use crate::models::auth::{ChallengeRow, WalletRow};

fn db_err(e: sqlx::Error) -> AppError {
    tracing::error!(error = %e, "database error");
    AppError::Internal(anyhow::anyhow!("database error"))
}

// ---------- auth_challenges ----------

pub async fn insert_challenge(
    pool: &sqlx::PgPool,
    wallet_address: &str,
    network: &str,
    nonce: &str,
    message: &str,
    expires_at: DateTime<Utc>,
) -> Result<Uuid, AppError> {
    let row: (Uuid,) = sqlx::query_as(
        "insert into auth_challenges (wallet_address, network, nonce, message, expires_at)
         values ($1, $2, $3, $4, $5) returning id",
    )
    .bind(wallet_address)
    .bind(network)
    .bind(nonce)
    .bind(message)
    .bind(expires_at)
    .fetch_one(pool)
    .await
    .map_err(db_err)?;
    Ok(row.0)
}

pub async fn get_challenge(
    pool: &sqlx::PgPool,
    id: Uuid,
) -> Result<Option<ChallengeRow>, AppError> {
    sqlx::query_as::<_, ChallengeRow>(
        "select id, wallet_address, network, nonce, message, expires_at, consumed_at
         from auth_challenges where id = $1",
    )
    .bind(id)
    .fetch_optional(pool)
    .await
    .map_err(db_err)
}

/// Atomically consume a challenge. Returns false if already consumed
/// (replay protection).
pub async fn consume_challenge(pool: &sqlx::PgPool, id: Uuid) -> Result<bool, AppError> {
    let res = sqlx::query(
        "update auth_challenges set consumed_at = now()
         where id = $1 and consumed_at is null and expires_at > now()",
    )
    .bind(id)
    .execute(pool)
    .await
    .map_err(db_err)?;
    Ok(res.rows_affected() == 1)
}

// ---------- profiles / wallets ----------

pub async fn find_wallet_user(
    pool: &sqlx::PgPool,
    address: &str,
    network: &str,
) -> Result<Option<Uuid>, AppError> {
    let row: Option<(Uuid,)> =
        sqlx::query_as("select user_id from wallets where address = $1 and network = $2")
            .bind(address)
            .bind(network)
            .fetch_optional(pool)
            .await
            .map_err(db_err)?;
    Ok(row.map(|r| r.0))
}

/// Create a profile + verified wallet link. Returns the profile (user) id.
pub async fn provision_user(
    pool: &sqlx::PgPool,
    address: &str,
    network: &str,
) -> Result<Uuid, AppError> {
    let mut tx = pool.begin().await.map_err(db_err)?;

    let profile_id: Uuid = sqlx::query_scalar("insert into profiles default values returning id")
        .fetch_one(&mut *tx)
        .await
        .map_err(db_err)?;

    sqlx::query(
        "insert into wallets (user_id, address, network, verified_at)
         values ($1, $2, $3, now())",
    )
    .bind(profile_id)
    .bind(address)
    .bind(network)
    .execute(&mut *tx)
    .await
    .map_err(db_err)?;

    tx.commit().await.map_err(db_err)?;
    Ok(profile_id)
}

/// Provision a stub profile + wallet link for an agreement invitee who has
/// never signed in. `verified_at` stays NULL until they complete wallet auth
/// (at which point `find_wallet_user` resolves them to this profile).
/// Runs in service context (app.user_id unset) like `provision_user`.
pub async fn provision_invitee(
    pool: &sqlx::PgPool,
    address: &str,
    network: &str,
) -> Result<Uuid, AppError> {
    let mut tx = pool.begin().await.map_err(db_err)?;

    let profile_id: Uuid = sqlx::query_scalar("insert into profiles default values returning id")
        .fetch_one(&mut *tx)
        .await
        .map_err(db_err)?;

    sqlx::query(
        "insert into wallets (user_id, address, network, verified_at)
         values ($1, $2, $3, null)",
    )
    .bind(profile_id)
    .bind(address)
    .bind(network)
    .execute(&mut *tx)
    .await
    .map_err(db_err)?;

    tx.commit().await.map_err(db_err)?;
    Ok(profile_id)
}

/// Fetch (user_id, address) pairs for a set of users — service context,
/// used to label agreement participants with their wallet addresses.
pub async fn wallet_addresses_for_users(
    pool: &sqlx::PgPool,
    user_ids: &[Uuid],
) -> Result<Vec<(Uuid, String)>, AppError> {
    let rows: Vec<(Uuid, String)> =
        sqlx::query_as("select user_id, address from wallets where user_id = any($1)")
            .bind(user_ids)
            .fetch_all(pool)
            .await
            .map_err(db_err)?;
    Ok(rows)
}

pub async fn list_wallets(pool: &sqlx::PgPool, user_id: Uuid) -> Result<Vec<WalletRow>, AppError> {
    sqlx::query_as::<_, WalletRow>(
        "select id, user_id, address, network, provider, verified_at
         from wallets where user_id = $1 order by created_at",
    )
    .bind(user_id)
    .fetch_all(pool)
    .await
    .map_err(db_err)
}

// ---------- sessions ----------

#[derive(Debug, sqlx::FromRow)]
pub struct SessionRow {
    pub id: Uuid,
    pub user_id: Uuid,
    pub expires_at: DateTime<Utc>,
}

pub async fn insert_session(
    pool: &sqlx::PgPool,
    user_id: Uuid,
    token_hash: &str,
    ttl_days: i64,
) -> Result<DateTime<Utc>, AppError> {
    let expires_at = Utc::now() + chrono::Duration::days(ttl_days);
    let row: (DateTime<Utc>,) = sqlx::query_as(
        "insert into sessions (user_id, token_hash, expires_at)
         values ($1, $2, $3)
         returning expires_at",
    )
    .bind(user_id)
    .bind(token_hash)
    .bind(expires_at)
    .fetch_one(pool)
    .await
    .map_err(db_err)?;
    Ok(row.0)
}

/// Resolve a bearer token to a user id. Returns None for unknown,
/// expired, or revoked sessions.
pub async fn resolve_session(
    pool: &sqlx::PgPool,
    token_hash: &str,
) -> Result<Option<Uuid>, AppError> {
    let row: Option<(Uuid,)> = sqlx::query_as(
        "select user_id from sessions
         where token_hash = $1 and revoked_at is null and expires_at > now()",
    )
    .bind(token_hash)
    .fetch_optional(pool)
    .await
    .map_err(db_err)?;
    Ok(row.map(|r| r.0))
}

/// Update profile fields for the given user (service context, like
/// `get_profile` — profiles RLS allows own-row updates via app.user_id,
/// so this runs inside `begin_user_tx` at the service layer instead).
pub async fn update_profile(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    user_id: Uuid,
    display_name: Option<&str>,
    username: Option<&str>,
    bio: Option<&str>,
) -> Result<(), AppError> {
    sqlx::query(
        "update profiles
         set display_name = coalesce($2, display_name),
             username = coalesce($3, username),
             bio = coalesce($4, bio),
             updated_at = now()
         where id = $1",
    )
    .bind(user_id)
    .bind(display_name)
    .bind(username)
    .bind(bio)
    .execute(&mut **tx)
    .await
    .map_err(db_err)?;
    Ok(())
}

pub async fn get_profile(
    pool: &sqlx::PgPool,
    user_id: Uuid,
) -> Result<Option<(Option<String>, Option<String>)>, AppError> {
    let row: Option<(Option<String>, Option<String>)> =
        sqlx::query_as("select username, display_name from profiles where id = $1")
            .bind(user_id)
            .fetch_optional(pool)
            .await
            .map_err(db_err)?;
    Ok(row)
}
