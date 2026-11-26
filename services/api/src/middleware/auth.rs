//! Authenticated-user extractor.
//!
//! Reads `Authorization: Bearer <token>`, hashes it, and resolves the
//! session to a user id. All auth-table access is service-context (the
//! sessions policies require app.user_id to be unset).

use axum::{
    extract::FromRequestParts,
    http::{header, request::Parts, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use serde::Serialize;
use uuid::Uuid;

use crate::{repositories, services::auth::hash_token, state::AppState};

pub struct AuthUser(pub Uuid);

#[derive(Serialize)]
struct AuthErrorBody {
    error: AuthErrorDetail,
}

#[derive(Serialize)]
struct AuthErrorDetail {
    code: &'static str,
    message: &'static str,
}

pub enum AuthRejection {
    Missing,
    Invalid,
    Unavailable,
}

impl IntoResponse for AuthRejection {
    fn into_response(self) -> Response {
        let (status, code, message) = match self {
            AuthRejection::Missing => (
                StatusCode::UNAUTHORIZED,
                "missing_token",
                "missing bearer token",
            ),
            AuthRejection::Invalid => (
                StatusCode::UNAUTHORIZED,
                "invalid_session",
                "invalid or expired session",
            ),
            AuthRejection::Unavailable => (
                StatusCode::SERVICE_UNAVAILABLE,
                "auth_unavailable",
                "authentication unavailable",
            ),
        };
        (
            status,
            Json(AuthErrorBody {
                error: AuthErrorDetail { code, message },
            }),
        )
            .into_response()
    }
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AuthRejection;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let header = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .ok_or(AuthRejection::Missing)?;

        let token = header
            .strip_prefix("Bearer ")
            .ok_or(AuthRejection::Missing)?;

        let pool = state.db.as_ref().ok_or(AuthRejection::Unavailable)?;

        let user_id = repositories::auth::resolve_session(pool, &hash_token(token))
            .await
            .map_err(|_| AuthRejection::Unavailable)?
            .ok_or(AuthRejection::Invalid)?;

        Ok(AuthUser(user_id))
    }
}
