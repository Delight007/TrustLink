use crate::config::Config;

/// Shared application state injected into Axum handlers via `State`.
/// Database pool, RPC clients, and job workers will be added here as
/// their integrations are implemented.
#[derive(Clone)]
pub struct AppState {
    pub config: Config,
}

impl AppState {
    pub fn new(config: Config) -> Self {
        Self { config }
    }
}
