use axum::Router;
use tower_http::{
    cors::{AllowOrigin, CorsLayer},
    request_id::{MakeRequestUuid, PropagateRequestIdLayer, SetRequestIdLayer},
    timeout::TimeoutLayer,
    trace::TraceLayer,
};

use crate::{handlers, state::AppState};

/// Compose the full application router.
///
/// Middleware order matters: the request ID is set first so downstream
/// layers (tracing, timeouts) can correlate logs.
pub fn build_router(state: AppState) -> Router {
    let cors = build_cors_layer(&state.config.cors_allowed_origins);

    Router::new()
        .nest("/api/v1", api_v1_router())
        .with_state(state)
        .layer(cors)
        .layer(TimeoutLayer::with_status_code(
            axum::http::StatusCode::REQUEST_TIMEOUT,
            std::time::Duration::from_secs(30),
        ))
        .layer(PropagateRequestIdLayer::x_request_id())
        .layer(SetRequestIdLayer::x_request_id(MakeRequestUuid))
        .layer(TraceLayer::new_for_http())
}

fn api_v1_router() -> Router<AppState> {
    use tower_governor::governor::GovernorConfigBuilder;
    use tower_governor::GovernorLayer;

    // Auth endpoints get a stricter per-IP rate limit (security doc §6).
    let auth_limiter = GovernorLayer::new(
        GovernorConfigBuilder::default()
            .per_second(2)
            .burst_size(5)
            .finish()
            .expect("valid governor config"),
    );

    let auth_routes = Router::new()
        .route(
            "/auth/wallet/challenge",
            axum::routing::post(handlers::auth::challenge),
        )
        .route(
            "/auth/wallet/verify",
            axum::routing::post(handlers::auth::verify),
        )
        .route_layer(auth_limiter);

    let agreement_routes = Router::new()
        .route(
            "/agreements",
            axum::routing::get(handlers::agreements::list).post(handlers::agreements::create),
        )
        .route(
            "/agreements/{id}",
            axum::routing::get(handlers::agreements::get),
        )
        .route(
            "/agreements/{id}/accept",
            axum::routing::post(handlers::agreements::accept),
        )
        .route(
            "/agreements/{id}/decline",
            axum::routing::post(handlers::agreements::decline),
        )
        .route(
            "/agreements/{id}/request-changes",
            axum::routing::post(handlers::agreements::request_changes),
        )
        .route(
            "/agreements/{id}/revise",
            axum::routing::post(handlers::agreements::revise),
        )
        .route(
            "/agreements/{id}/cancel",
            axum::routing::post(handlers::agreements::cancel),
        )
        .route(
            "/agreements/{id}/escrow/prepare",
            axum::routing::post(handlers::escrow::prepare),
        )
        .route(
            "/agreements/{id}/escrow/submit",
            axum::routing::post(handlers::escrow::submit),
        )
        .route(
            "/agreements/{id}/escrow/state",
            axum::routing::get(handlers::escrow::state),
        );

    let tradeguard_routes = Router::new()
        .route(
            "/tradeguard/research",
            axum::routing::post(handlers::tradeguard::research),
        )
        .route(
            "/tradeguard/reports/{id}",
            axum::routing::get(handlers::tradeguard::report),
        )
        .route(
            "/voice/transcribe",
            axum::routing::post(handlers::tradeguard::transcribe),
        );

    Router::new()
        .route("/health", axum::routing::get(handlers::health::health))
        .route("/me", axum::routing::get(handlers::auth::me).patch(handlers::auth::update_me))
        .merge(auth_routes)
        .merge(agreement_routes)
        .merge(tradeguard_routes)
}

fn build_cors_layer(origins: &[String]) -> CorsLayer {
    use axum::http::{HeaderValue, Method};

    let parsed: Vec<HeaderValue> = origins
        .iter()
        .filter_map(|o| HeaderValue::from_str(o).ok())
        .collect();

    // Empty allowlist => deny all cross-origin browser requests.
    // Non-browser clients are unaffected by CORS.
    CorsLayer::new()
        .allow_origin(AllowOrigin::list(parsed))
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PATCH,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers(tower_http::cors::Any)
}
