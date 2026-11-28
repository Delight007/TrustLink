use uuid::Uuid;

use crate::{
    errors::AppError,
    models::tradeguard::{EvidenceDto, ReportDto},
    repositories::begin_user_tx,
};

/// Insert a new report row inside the caller's user transaction.
/// Returns the new report id.
pub async fn insert_report(
    pool: &sqlx::PgPool,
    user_id: Uuid,
    subject: &str,
    subject_type: &str,
    status: &str,
) -> Result<Uuid, AppError> {
    let mut tx = begin_user_tx(pool, user_id).await?;
    let id: Uuid = sqlx::query_scalar(
        "insert into tradeguard_reports (requested_by, subject, subject_type, status)
         values ($1, $2, $3, $4::tradeguard_status) returning id",
    )
    .bind(user_id)
    .bind(subject)
    .bind(subject_type)
    .bind(status)
    .fetch_one(&mut *tx)
    .await
    .map_err(|e| {
        tracing::error!(error = %e, "failed to insert tradeguard report");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit tradeguard report");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(id)
}

/// Insert an evidence row. Must run WITHOUT app.user_id (service context)
/// per the tradeguard_evidence_service_write RLS policy.
pub async fn insert_evidence(
    pool: &sqlx::PgPool,
    report_id: Uuid,
    source_url: &str,
    evidence_type: &str,
    excerpt: Option<&str>,
) -> Result<(), AppError> {
    sqlx::query(
        "insert into tradeguard_evidence (report_id, source_url, evidence_type, excerpt)
         values ($1, $2, $3, $4)",
    )
    .bind(report_id)
    .bind(source_url)
    .bind(evidence_type)
    .bind(excerpt)
    .execute(pool)
    .await
    .map_err(|e| {
        tracing::error!(error = %e, "failed to insert tradeguard evidence");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(())
}

/// Finalize a report: status + summary + retrieved_at (user tx for RLS).
pub async fn complete_report(
    pool: &sqlx::PgPool,
    user_id: Uuid,
    report_id: Uuid,
    status: &str,
    summary: &serde_json::Value,
) -> Result<(), AppError> {
    let mut tx = begin_user_tx(pool, user_id).await?;
    sqlx::query(
        "update tradeguard_reports
         set status = $3::tradeguard_status, summary_json = $4, retrieved_at = now()
         where id = $1 and requested_by = $2",
    )
    .bind(report_id)
    .bind(user_id)
    .bind(status)
    .bind(summary)
    .execute(&mut *tx)
    .await
    .map_err(|e| {
        tracing::error!(error = %e, "failed to complete tradeguard report");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit tradeguard report");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;
    Ok(())
}

/// Fetch a report + its evidence (user tx for RLS).
pub async fn get_report(
    pool: &sqlx::PgPool,
    user_id: Uuid,
    report_id: Uuid,
) -> Result<ReportDto, AppError> {
    let mut tx = begin_user_tx(pool, user_id).await?;

    let row = sqlx::query_as::<_, ReportRow>(
        "select id, subject, subject_type, status::text as status,
                summary_json, retrieved_at, created_at
         from tradeguard_reports
         where id = $1 and requested_by = $2",
    )
    .bind(report_id)
    .bind(user_id)
    .fetch_optional(&mut *tx)
    .await
    .map_err(|e| {
        tracing::error!(error = %e, "failed to fetch tradeguard report");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?
    .ok_or(AppError::NotFound)?;

    let evidence = sqlx::query_as::<_, EvidenceRow>(
        "select id, source_url, evidence_type, excerpt, retrieved_at
         from tradeguard_evidence
         where report_id = $1
         order by retrieved_at",
    )
    .bind(report_id)
    .fetch_all(&mut *tx)
    .await
    .map_err(|e| {
        tracing::error!(error = %e, "failed to fetch tradeguard evidence");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?
    .into_iter()
    .map(|e| EvidenceDto {
        id: e.id,
        source_url: e.source_url,
        evidence_type: e.evidence_type,
        excerpt: e.excerpt,
        retrieved_at: e.retrieved_at,
    })
    .collect();

    tx.commit().await.map_err(|e| {
        tracing::error!(error = %e, "failed to commit tradeguard read");
        AppError::Internal(anyhow::anyhow!("database error"))
    })?;

    Ok(ReportDto {
        id: row.id,
        subject: row.subject,
        subject_type: row.subject_type,
        status: row.status,
        summary: row.summary_json.unwrap_or(serde_json::json!({})),
        evidence,
        retrieved_at: row.retrieved_at,
        created_at: row.created_at,
    })
}

#[derive(sqlx::FromRow)]
struct ReportRow {
    id: Uuid,
    subject: String,
    subject_type: String,
    status: String,
    summary_json: Option<serde_json::Value>,
    retrieved_at: Option<chrono::DateTime<chrono::Utc>>,
    created_at: chrono::DateTime<chrono::Utc>,
}

#[derive(sqlx::FromRow)]
struct EvidenceRow {
    id: Uuid,
    source_url: String,
    evidence_type: String,
    excerpt: Option<String>,
    retrieved_at: chrono::DateTime<chrono::Utc>,
}
