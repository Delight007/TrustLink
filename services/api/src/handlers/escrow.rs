use axum::{
    extract::{Path, State},
    Json,
};
use uuid::Uuid;

use crate::{
    errors::AppError,
    middleware::auth::AuthUser,
    services::{self, escrow},
    state::AppState,
};

/// POST /api/v1/agreements/{id}/escrow/prepare
pub async fn prepare(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
    Json(req): Json<escrow::PrepareEscrowRequest>,
) -> Result<Json<escrow::PrepareEscrowResponse>, AppError> {
    let res = services::escrow::prepare_escrow_transaction(&state, user_id, id, &req).await?;
    Ok(Json(res))
}

/// POST /api/v1/agreements/{id}/escrow/submit
pub async fn submit(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
    Json(req): Json<escrow::SubmitEscrowRequest>,
) -> Result<Json<escrow::SubmitEscrowResponse>, AppError> {
    let res = services::escrow::submit_escrow_transaction(&state, user_id, id, &req).await?;
    Ok(Json(res))
}

/// GET /api/v1/agreements/{id}/escrow/state
pub async fn state(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
) -> Result<Json<crate::repositories::escrow::EscrowStateDto>, AppError> {
    let res = services::escrow::get_escrow_state(&state, user_id, id).await?;
    Ok(Json(res))
}
