use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use uuid::Uuid;

use crate::{
    errors::AppError,
    middleware::auth::AuthUser,
    models::agreements::{
        AgreementDetailDto, AgreementDto, CreateAgreementRequest, RequestChangesRequest,
        ReviseAgreementRequest,
    },
    services,
    state::AppState,
};

/// POST /api/v1/agreements — create a pending agreement + invite counterparty.
pub async fn create(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Json(req): Json<CreateAgreementRequest>,
) -> Result<(StatusCode, Json<AgreementDetailDto>), AppError> {
    let res = services::agreements::create_agreement(&state, user_id, &req).await?;
    Ok((StatusCode::CREATED, Json(res)))
}

/// GET /api/v1/agreements — list agreements the caller participates in.
pub async fn list(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
) -> Result<Json<Vec<AgreementDto>>, AppError> {
    let res = services::agreements::list_agreements(&state, user_id).await?;
    Ok(Json(res))
}

/// GET /api/v1/agreements/{id} — agreement detail (participants, milestones, terms).
pub async fn get(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
) -> Result<Json<AgreementDetailDto>, AppError> {
    let res = services::agreements::get_agreement(&state, user_id, id).await?;
    Ok(Json(res))
}

/// POST /api/v1/agreements/{id}/accept — invitee accepts; agreement → active.
pub async fn accept(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
) -> Result<Json<AgreementDetailDto>, AppError> {
    let res = services::agreements::accept_agreement(&state, user_id, id).await?;
    Ok(Json(res))
}

/// POST /api/v1/agreements/{id}/decline — invitee declines; agreement cancelled.
pub async fn decline(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    services::agreements::decline_agreement(&state, user_id, id).await?;
    Ok(StatusCode::NO_CONTENT)
}

/// POST /api/v1/agreements/{id}/request-changes — invitee asks for revised terms.
pub async fn request_changes(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
    Json(req): Json<RequestChangesRequest>,
) -> Result<Json<AgreementDetailDto>, AppError> {
    let res = services::agreements::request_changes(&state, user_id, id, &req).await?;
    Ok(Json(res))
}

/// POST /api/v1/agreements/{id}/revise — creator revises terms and resends.
pub async fn revise(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
    Json(req): Json<ReviseAgreementRequest>,
) -> Result<Json<AgreementDetailDto>, AppError> {
    let res = services::agreements::revise_agreement(&state, user_id, id, &req).await?;
    Ok(Json(res))
}

/// POST /api/v1/agreements/{id}/cancel — creator cancels a pending agreement.
pub async fn cancel(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    services::agreements::cancel_agreement(&state, user_id, id).await?;
    Ok(StatusCode::NO_CONTENT)
}
