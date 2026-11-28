//! ElevenLabs speech-to-text client — transcribes voice input for TradeGuard.
//!
//! Server-side only; the API key never leaves the backend.

use anyhow::{anyhow, Result};

const STT_URL: &str = "https://api.elevenlabs.io/v1/speech-to-text";

/// Transcribe an audio blob (webm/mp3/m4a/wav) to text via Scribe v1.
pub async fn transcribe(
    api_key: &str,
    audio: Vec<u8>,
    filename: &str,
    content_type: &str,
) -> Result<String> {
    let part = reqwest::multipart::Part::bytes(audio)
        .file_name(filename.to_string())
        .mime_str(content_type)?;

    let form = reqwest::multipart::Form::new()
        .part("file", part)
        .text("model_id", "scribe_v1");

    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(45))
        .build()?;

    let resp = client
        .post(STT_URL)
        .header("xi-api-key", api_key)
        .multipart(form)
        .send()
        .await?;

    if !resp.status().is_success() {
        let status = resp.status();
        let text = resp.text().await.unwrap_or_default();
        return Err(anyhow!("elevenlabs stt failed ({status}): {text}"));
    }

    let body: serde_json::Value = resp.json().await?;
    body.get("text")
        .and_then(|t| t.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .ok_or_else(|| anyhow!("elevenlabs returned empty transcript"))
}
