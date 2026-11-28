use std::net::SocketAddr;

/// Validated runtime configuration, loaded once at startup.
///
/// Only fields required for the API to serve traffic are mandatory.
/// Provider credentials are `Option` until the corresponding feature is
/// implemented; they are validated for presence at the point of use.
#[derive(Clone, Debug)]
pub struct Config {
    pub api_addr: SocketAddr,
    pub cors_allowed_origins: Vec<String>,
    pub solana_network: String,
    pub solana_rpc_url: Option<String>,
    /// Path to the generated Anchor IDL (target/idl/*.json).
    pub solana_idl_path: String,
    pub database_url: Option<String>,
    /// Domain bound into wallet auth challenge messages (SIWS-style).
    pub auth_domain: String,
    /// TradeGuard research provider keys (server-side only).
    pub firecrawl_api_key: Option<String>,
    pub gemini_api_key: Option<String>,
    pub gemini_model: String,
    /// ElevenLabs speech-to-text for voice input.
    pub elevenlabs_api_key: Option<String>,
}

#[derive(Debug, thiserror::Error)]
pub enum ConfigError {
    #[error("invalid {field}: {reason}")]
    Invalid { field: &'static str, reason: String },
    #[error("missing required environment variable: {0}")]
    Missing(&'static str),
}

impl Config {
    pub fn from_env() -> Result<Self, ConfigError> {
        let api_addr_raw = std::env::var("API_ADDR").unwrap_or_else(|_| "127.0.0.1:8080".into());
        let api_addr = api_addr_raw
            .parse::<SocketAddr>()
            .map_err(|e| ConfigError::Invalid {
                field: "API_ADDR",
                reason: e.to_string(),
            })?;

        let cors_allowed_origins = std::env::var("CORS_ALLOWED_ORIGINS")
            .unwrap_or_default()
            .split(',')
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string)
            .collect();

        Ok(Self {
            api_addr,
            cors_allowed_origins,
            solana_network: std::env::var("SOLANA_NETWORK").unwrap_or_else(|_| "devnet".into()),
            solana_rpc_url: std::env::var("SOLANA_RPC_URL").ok(),
            solana_idl_path: std::env::var("TRUSTLINK_IDL_PATH").unwrap_or_else(|_| {
                "../../programs/trustlink_escrow/target/idl/trustlink_escrow.json".into()
            }),
            database_url: std::env::var("DATABASE_URL").ok(),
            auth_domain: std::env::var("AUTH_DOMAIN")
                .unwrap_or_else(|_| "http://localhost:8081".into()),
            firecrawl_api_key: std::env::var("FIRECRAWL_API_KEY").ok(),
            gemini_api_key: std::env::var("GEMINI_API_KEY").ok(),
            gemini_model: std::env::var("GEMINI_MODEL")
                .unwrap_or_else(|_| "gemini-2.5-flash".into()),
            elevenlabs_api_key: std::env::var("ELEVENLABS_API_KEY").ok(),
        })
    }
}
