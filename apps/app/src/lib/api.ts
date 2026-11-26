/**
 * Typed API client for the TrustLink Rust API.
 *
 * Base URL comes from EXPO_PUBLIC_API_URL (public, safe to bundle).
 * Auth token is injected per-request by callers via the `token` option.
 */

import type {
  AgreementDetail,
  AgreementSummary,
  CreateAgreementInput,
  User,
} from "@/lib/types";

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

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

interface ErrorEnvelope {
  error?: { code?: string; message?: string };
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string } = {},
): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body !== undefined
        ? { "content-type": "application/json" }
        : {}),
      ...(options.token ? { authorization: `Bearer ${options.token}` } : {}),
    },
    body:
      options.body !== undefined ? JSON.stringify(options.body) : null,
  });

  if (res.status === 204) return undefined as T;

  const data = (await res.json().catch(() => null)) as
    | (T & ErrorEnvelope)
    | null;

  if (!res.ok) {
    const env = data as ErrorEnvelope | null;
    throw new ApiError(
      res.status,
      env?.error?.code ?? "unknown",
      env?.error?.message ?? `request failed (${res.status})`,
    );
  }
  return data as T;
}

// ---------- auth ----------

export interface Challenge {
  challenge_id: string;
  nonce: string;
  message: string;
  expires_at: string;
}

export interface VerifyResponse {
  token: string;
  token_type: string;
  expires_at: string;
  user: User;
}

export const authApi = {
  challenge: (walletAddress: string, network = "devnet") =>
    request<Challenge>("/auth/wallet/challenge", {
      method: "POST",
      body: { wallet_address: walletAddress, network },
    }),
  verify: (challengeId: string, signature: string) =>
    request<VerifyResponse>("/auth/wallet/verify", {
      method: "POST",
      body: { challenge_id: challengeId, signature },
    }),
  me: (token: string) => request<User>("/me", { token }),
};

// ---------- agreements ----------

export const agreementsApi = {
  list: (token: string) => request<AgreementSummary[]>("/agreements", { token }),
  get: (token: string, id: string) =>
    request<AgreementDetail>(`/agreements/${id}`, { token }),
  create: (token: string, input: CreateAgreementInput) =>
    request<AgreementDetail>("/agreements", {
      method: "POST",
      body: input,
      token,
    }),
  accept: (token: string, id: string) =>
    request<AgreementDetail>(`/agreements/${id}/accept`, {
      method: "POST",
      token,
    }),
  decline: (token: string, id: string) =>
    request<void>(`/agreements/${id}/decline`, { method: "POST", token }),
  cancel: (token: string, id: string) =>
    request<void>(`/agreements/${id}/cancel`, { method: "POST", token }),
};
