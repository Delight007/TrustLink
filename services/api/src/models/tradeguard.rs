use serde::{Deserialize, Serialize};
use uuid::Uuid;

/// POST /api/v1/tradeguard/research — subject to research.
#[derive(Debug, Deserialize)]
pub struct ResearchRequest {
    /// Public website URL of the counterparty (optional if name given).
    pub url: Option<String>,
    /// Business / person name to research.
    pub name: Option<String>,
    /// What is being bought/commissioned (transaction context).
    pub context: Option<String>,
    /// Optional region or category hint.
    pub region: Option<String>,
}

/// One evidence row attached to a report.
#[derive(Debug, Serialize)]
pub struct EvidenceDto {
    pub id: Uuid,
    pub source_url: String,
    pub evidence_type: String,
    pub excerpt: Option<String>,
    pub retrieved_at: chrono::DateTime<chrono::Utc>,
}

/// GET /api/v1/tradeguard/reports/{id} — persisted report.
#[derive(Debug, Serialize)]
pub struct ReportDto {
    pub id: Uuid,
    pub subject: String,
    pub subject_type: String,
    pub status: String,
    /// Structured report JSON produced by the model (validated loosely).
    pub summary: serde_json::Value,
    pub evidence: Vec<EvidenceDto>,
    pub retrieved_at: Option<chrono::DateTime<chrono::Utc>>,
    pub created_at: chrono::DateTime<chrono::Utc>,
}

/// POST /api/v1/tradeguard/research — synchronous response with the
/// freshly generated report (also persisted for later retrieval).
#[derive(Debug, Serialize)]
pub struct ResearchResponse {
    pub report_id: Uuid,
    pub report: serde_json::Value,
    pub sources: Vec<EvidenceDto>,
    pub status: String,
}

/// POST /api/v1/voice/transcribe — ElevenLabs STT result.
#[derive(Debug, Serialize)]
pub struct TranscribeResponse {
    pub text: String,
}
