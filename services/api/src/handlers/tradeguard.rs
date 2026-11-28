use axum::{
    body::Bytes,
    extract::{Multipart, Path, State},
    http::StatusCode,
    Json,
};
use uuid::Uuid;

use crate::{
    errors::AppError,
    middleware::auth::AuthUser,
    models::tradeguard::{
        ReportDto, ResearchRequest, ResearchResponse, TranscribeResponse,
    },
    repositories,
    services,
    state::AppState,
};

/// POST /api/v1/tradeguard/research — run a TradeGuard research request.
pub async fn research(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Json(req): Json<ResearchRequest>,
) -> Result<(StatusCode, Json<ResearchResponse>), AppError> {
    let res = services::tradeguard::research(&state, user_id, &req).await?;
    Ok((StatusCode::CREATED, Json(res)))
}

/// GET /api/v1/tradeguard/reports/{id} — fetch a persisted report.
pub async fn report(
    State(state): State<AppState>,
    AuthUser(user_id): AuthUser,
    Path(id): Path<Uuid>,
) -> Result<Json<ReportDto>, AppError> {
    let pool = state.db.as_ref().ok_or_else(|| {
        AppError::Internal(anyhow::anyhow!("database unavailable"))
    })?;
    let res = repositories::tradeguard::get_report(pool, user_id, id).await?;
    Ok(Json(res))
}

/// POST /api/v1/voice/transcribe — ElevenLabs speech-to-text proxy.
/// Accepts multipart form with an `audio` file field.
pub async fn transcribe(
    State(state): State<AppState>,
    AuthUser(_user_id): AuthUser,
    mut multipart: Multipart,
) -> Result<Json<TranscribeResponse>, AppError> {
    let api_key = state
        .config
        .elevenlabs_api_key
        .as_deref()
        .ok_or_else(|| AppError::Validation("voice input not configured".into()))?;

    let mut audio: Option<(Bytes, String, String)> = None;
    while let Some(field) = multipart.next_field().await.map_err(|e| {
        AppError::Validation(format!("invalid multipart body: {e}"))
    })? {
        let name = field.name().unwrap_or("").to_string();
        if name == "audio" || name == "file" {
            let content_type = field
                .content_type()
                .unwrap_or("application/octet-stream")
                .to_string();
            let file_name = field
                .file_name()
                .unwrap_or("audio.webm")
                .to_string();
            let bytes = field.bytes().await.map_err(|e| {
                AppError::Validation(format!("failed to read audio: {e}"))
            })?;
            if bytes.is_empty() {
                return Err(AppError::Validation("empty audio file".into()));
            }
            if bytes.len() > 25 * 1024 * 1024 {
                return Err(AppError::Validation("audio too large (max 25MB)".into()));
            }
            audio = Some((bytes, file_name, content_type));
            break;
        }
    }

    let (bytes, file_name, content_type) = audio
        .ok_or_else(|| AppError::Validation("missing audio file field".into()))?;

    let text = crate::integrations::elevenlabs::transcribe(
        api_key,
        bytes.to_vec(),
        &file_name,
        &content_type,
    )
    .await
    .map_err(|e| {
        tracing::warn!(error = %e, "elevenlabs transcription failed");
        AppError::Internal(anyhow::anyhow!("transcription failed"))
    })?;

    Ok(Json(TranscribeResponse { text }))
}
