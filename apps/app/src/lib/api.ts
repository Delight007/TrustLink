/**
 * Typed API client for the TrustLink Rust API.
 *
 * Base URL comes from EXPO_PUBLIC_API_URL (public, safe to bundle).
 * This is a stub for M0 — real endpoints land with their features.
 * When packages/api-client is created, this file will re-export it.
 */

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080";

export interface HealthStatus {
  status: string;
  service: string;
}

export async function checkApiHealth(): Promise<HealthStatus> {
  const res = await fetch(`${API_URL}/api/v1/health`);
  if (!res.ok) {
    throw new Error(`API health check failed: ${res.status}`);
  }
  return (await res.json()) as HealthStatus;
}
