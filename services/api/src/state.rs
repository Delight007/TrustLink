use sqlx::postgres::PgPoolOptions;

use crate::config::Config;
use crate::integrations::solana::{ProgramIdl, RpcClient, SolanaContext};

/// Shared application state injected into Axum handlers via `State`.
///
/// `db` is `None` when DATABASE_URL is not configured — the API still
/// serves endpoints that don't need persistence. Once a feature requires
/// the database, handlers must treat `None` as a configuration error.
#[derive(Clone)]
pub struct AppState {
    pub config: Config,
    pub db: Option<sqlx::PgPool>,
    /// On-chain program context; `None` when SOLANA_RPC_URL is unset.
    pub solana: Option<SolanaContext>,
}

impl AppState {
    pub async fn new(config: Config) -> Self {
        let db = match &config.database_url {
            Some(url) => {
                // Bounded pool: Supabase pooler connection limits are
                // shared across the project; keep this conservative.
                match PgPoolOptions::new()
                    .max_connections(5)
                    .acquire_timeout(std::time::Duration::from_secs(5))
                    .connect(url)
                    .await
                {
                    Ok(pool) => {
                        tracing::info!("database pool connected");
                        Some(pool)
                    }
                    Err(e) => {
                        tracing::error!(error = %e, "database connection failed");
                        None
                    }
                }
            }
            None => {
                tracing::warn!("DATABASE_URL not set; database features disabled");
                None
            }
        };

        let solana = match &config.solana_rpc_url {
            Some(url) => match ProgramIdl::load(std::path::Path::new(&config.solana_idl_path)) {
                Ok(idl) => {
                    tracing::info!(program = %idl.program_id, "solana program IDL loaded");
                    Some(SolanaContext {
                        idl,
                        rpc: RpcClient::new(url.clone()),
                    })
                }
                Err(e) => {
                    tracing::error!(error = %e, "failed to load Anchor IDL");
                    None
                }
            },
            None => {
                tracing::warn!("SOLANA_RPC_URL not set; escrow features disabled");
                None
            }
        };

        Self { config, db, solana }
    }
}
