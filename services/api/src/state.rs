use sqlx::postgres::PgPoolOptions;

use crate::config::Config;

/// Shared application state injected into Axum handlers via `State`.
///
/// `db` is `None` when DATABASE_URL is not configured — the API still
/// serves endpoints that don't need persistence. Once a feature requires
/// the database, handlers must treat `None` as a configuration error.
#[derive(Clone)]
pub struct AppState {
    pub config: Config,
    pub db: Option<sqlx::PgPool>,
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

        Self { config, db }
    }
}
