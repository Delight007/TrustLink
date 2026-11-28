use axum::{extract::State, Json};

use crate::{
    errors::AppError,
    middleware::auth::AuthUser,
    models::auth::{ChallengeRequest, ChallengeResponse, UpdateProfileRequest, UserDto, VerifyRequest, VerifyResponse},
    services,
    state::AppState,
};

/// POST /api/v1/auth/wallet/challenge — issue a signed-login challenge.
pub async fn challenge(
    State(state): State<AppState>,
    Json(req): Json<ChallengeRequest>,
) -> Result<Json<ChallengeResponse>, AppError> {
    let res = services::auth::create_challenge(&state, &req.wallet_address, req.network).await?;
    Ok(Json(res))
}

/// POST /api/v1/auth/wallet/verify — verify signature, consume nonce,
/// provision user if needed, and issue a session token.
pub async fn verify(
    State(state): State<AppState>,
    Json(req): Json<VerifyRequest>,
) -> Result<Json<VerifyResponse>, AppError> {
    let res = services::auth::verify_challenge(&state, &req).await?;
    Ok(Json(res))
}

/// PATCH /api/v1/me — update profile fields (onboarding).
pub async fn update_me(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Json(req): Json<UpdateProfileRequest>,
) -> Result<Json<UserDto>, AppError> {
    let res = services::auth::update_profile(&state, user_id, &req).await?;
    Ok(Json(res))
}

/// GET /api/v1/me — current user profile + linked wallets.
pub async fn me(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
) -> Result<Json<UserDto>, AppError> {
    let res = services::auth::get_me(&state, user_id).await?;
    Ok(Json(res))
}
