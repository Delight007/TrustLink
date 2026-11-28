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
  ReviseAgreementInput,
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
  updateMe: (
    token: string,
    body: { display_name?: string; username?: string; bio?: string },
  ) => request<User>("/me", { method: "PATCH", body, token }),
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
  requestChanges: (token: string, id: string, note?: string) =>
    request<AgreementDetail>(`/agreements/${id}/request-changes`, {
      method: "POST",
      body: { note: note ?? null },
      token,
    }),
  revise: (token: string, id: string, input: ReviseAgreementInput) =>
    request<AgreementDetail>(`/agreements/${id}/revise`, {
      method: "POST",
      body: input,
      token,
    }),
  cancel: (token: string, id: string) =>
    request<void>(`/agreements/${id}/cancel`, { method: "POST", token }),
};

// ---------- escrow (on-chain) ----------

export type EscrowAction = "initialize" | "fund" | "release" | "cancel";

export interface PrepareEscrowResponse {
  action: EscrowAction;
  transaction: string;
  blockhash: string;
  last_valid_block_height: number;
  fee_payer: string;
}

export interface SubmitEscrowResponse {
  signature: string;
}

export interface EscrowState {
  initialized: boolean;
  funded: boolean;
  released: boolean;
  cancelled: boolean;
}

export const escrowApi = {
  prepare: (
    token: string,
    id: string,
    action: EscrowAction,
    amountBaseUnits?: number,
  ) =>
    request<PrepareEscrowResponse>(`/agreements/${id}/escrow/prepare`, {
      method: "POST",
      body: { action, amount_base_units: amountBaseUnits ?? null },
      token,
    }),
  submit: (
    token: string,
    id: string,
    transaction: string,
    action: EscrowAction,
  ) =>
    request<SubmitEscrowResponse>(`/agreements/${id}/escrow/submit`, {
      method: "POST",
      body: { transaction, action },
      token,
    }),
  state: (token: string, id: string) =>
    request<EscrowState>(`/agreements/${id}/escrow/state`, { token }),
};

// ---------- tradeguard research ----------

export interface ResearchInput {
  url?: string;
  name?: string;
  context?: string;
  region?: string;
}

export interface TradeGuardEvidence {
  id: string;
  source_url: string;
  evidence_type: string;
  excerpt: string | null;
  retrieved_at: string;
}

export interface TradeGuardReport {
  id: string;
  subject: string;
  subject_type: string;
  status: string;
  summary: Record<string, unknown>;
  evidence: TradeGuardEvidence[];
  retrieved_at: string | null;
  created_at: string;
}

export interface ResearchResult {
  report_id: string;
  report: Record<string, unknown>;
  sources: TradeGuardEvidence[];
  status: string;
}

export const tradeguardApi = {
  research: (token: string, input: ResearchInput) =>
    request<ResearchResult>("/tradeguard/research", {
      method: "POST",
      body: input,
      token,
    }),
  report: (token: string, id: string) =>
    request<TradeGuardReport>(`/tradeguard/reports/${id}`, { token }),
};

// ---------- voice (ElevenLabs STT via API proxy) ----------

export const voiceApi = {
  transcribe: async (
    token: string,
    audio: Blob,
    filename = "audio.webm",
  ): Promise<{ text: string }> => {
    const form = new FormData();
    form.append("audio", audio, filename);
    const res = await fetch(`${API_URL}/api/v1/voice/transcribe`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      body: form,
    });
    const data = (await res.json().catch(() => null)) as
      | ({ text?: string } & ErrorEnvelope)
      | null;
    if (!res.ok) {
      throw new ApiError(
        res.status,
        data?.error?.code ?? "unknown",
        data?.error?.message ?? `transcription failed (${res.status})`,
      );
    }
    return { text: data?.text ?? "" };
  },
};
