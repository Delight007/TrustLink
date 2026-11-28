//! Firecrawl scrape client — fetches public page markdown for TradeGuard.
//!
//! Server-side only; the API key never leaves the backend.

use anyhow::{anyhow, Result};
use serde::Deserialize;

const SCRAPE_URL: &str = "https://api.firecrawl.dev/v1/scrape";

#[derive(Debug, Deserialize)]
pub struct ScrapeResult {
    pub markdown: Option<String>,
    pub metadata: Option<ScrapeMetadata>,
}

#[derive(Debug, Deserialize)]
pub struct ScrapeMetadata {
    pub title: Option<String>,
    pub description: Option<String>,
    pub source_url: Option<String>,
}

#[derive(Debug)]
pub struct ScrapedPage {
    pub url: String,
    pub title: String,
    pub markdown: String,
}

/// Scrape a single public URL. Caller is responsible for SSRF validation.
pub async fn scrape(api_key: &str, url: &str) -> Result<ScrapedPage> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(30))
        .build()?;

    let resp = client
        .post(SCRAPE_URL)
        .bearer_auth(api_key)
        .json(&serde_json::json!({
            "url": url,
            "formats": ["markdown"],
            "onlyMainContent": true,
        }))
        .send()
        .await?;

    if !resp.status().is_success() {
        return Err(anyhow!("firecrawl scrape failed: {}", resp.status()));
    }

    let body: serde_json::Value = resp.json().await?;
    let data = body
        .get("data")
        .ok_or_else(|| anyhow!("firecrawl response missing data"))?;

    let markdown = data
        .get("markdown")
        .and_then(|m| m.as_str())
        .unwrap_or("")
        .to_string();

    if markdown.trim().is_empty() {
        return Err(anyhow!("firecrawl returned empty content"));
    }

    let metadata = data.get("metadata");
    let title = metadata
        .and_then(|m| m.get("title"))
        .and_then(|t| t.as_str())
        .unwrap_or("")
        .to_string();

    Ok(ScrapedPage {
        url: url.to_string(),
        title: if title.is_empty() { url.to_string() } else { title },
        markdown,
    })
}
