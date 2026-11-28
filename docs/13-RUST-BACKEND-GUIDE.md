# TrustLink — Rust Backend Implementation Guide

**Backend decision:** Rust + Axum + Tokio + SQLx  
**Status:** Approved technology direction; implementation details must be validated during M0.

This guide defines the off-chain Rust API. It does not replace the Anchor program specification. The API and Anchor program are separate Rust applications.

## 1. Responsibility boundary

### Rust API (`services/api`)

- HTTP API for the Expo web/mobile application.
- Wallet challenge verification and application sessions.
- Profiles, agreements, invitations, milestones, evidence metadata, disputes, reviews, and notifications.
- TradeGuard orchestration and Firecrawl integration.
- ElevenLabs integration if included.
- Preparing and independently verifying Solana transactions.
- Reading program accounts and synchronizing confirmed chain state with PostgreSQL.
- Background research, indexing, and reconciliation jobs.

### Anchor program (`programs/trustlink_escrow`)

- On-chain agreement/escrow state.
- PDA authority and token vault custody.
- Funding, milestone release, cancellation, refund, and authorized dispute transitions.
- Signer, account, mint, amount, and state-transition enforcement.

The API must never be treated as the custodian of escrow funds. A database row is not proof of an on-chain payment. AI must not sign or directly execute financial actions.

## 2. Recommended Rust stack

| Area | Choice | Responsibility |
|---|---|---|
| HTTP framework | Axum | Routes, extractors, middleware integration |
| Async runtime | Tokio | Async I/O and worker runtime |
| Database | SQLx + PostgreSQL | Typed queries, pool, migrations |
| Serialization | Serde | Request/response serialization |
| HTTP client | Reqwest | Firecrawl, ElevenLabs, and provider APIs |
| Middleware | Tower / tower-http | CORS, tracing, timeouts, request limits |
| Logging | tracing | Structured logs and spans |
| Configuration | Environment + typed config loader | Validated runtime configuration |
| API contract | OpenAPI-compatible tooling | Documented frontend/backend contract |
| Validation | Typed DTOs and explicit domain validation | Reject invalid input at boundaries |

Do not copy dependency versions from old snippets. During M0, check current stable compatibility, select versions that work together, pin them in `Cargo.toml`/`Cargo.lock`, and document the decision. Evaluate maintained wallet-signature and Solana client crates before selecting them.

## 3. Service layout

```text
services/api/
├── Cargo.toml
├── Cargo.lock
├── migrations/
└── src/
    ├── main.rs
    ├── config/
    │   └── mod.rs
    ├── state.rs
    ├── routes/
    │   └── mod.rs
    ├── handlers/
    │   ├── auth.rs
    │   ├── profiles.rs
    │   ├── tradeguard.rs
    │   ├── agreements.rs
    │   ├── milestones.rs
    │   ├── escrow.rs
    │   ├── disputes.rs
    │   └── notifications.rs
    ├── middleware/
    │   ├── auth.rs
    │   ├── request_id.rs
    │   └── rate_limit.rs
    ├── domain/
    │   ├── agreements.rs
    │   ├── milestones.rs
    │   └── money.rs
    ├── models/              # API DTOs; separate from database records
    ├── services/            # Use cases and orchestration
    ├── repositories/        # SQLx queries and persistence
    ├── integrations/
    │   ├── firecrawl/
    │   ├── elevenlabs/
    │   └── solana/
    ├── jobs/
    │   ├── research.rs
    │   ├── chain_indexer.rs
    │   └── reconciliation.rs
    └── errors/
        └── mod.rs
```

Keep handlers thin. They should authenticate/extract input, call a service, and map the result to an HTTP response. Business rules belong in domain/services. SQL belongs in repositories. Provider-specific response structures should be normalized before they enter domain logic.

## 4. Request lifecycle

```text
HTTP request
    |
    v
Axum router + middleware
    |
    v
Authentication / request validation
    |
    v
Handler (thin transport boundary)
    |
    v
Domain service / use case
    |
    +------> Repository (SQLx / PostgreSQL)
    |
    +------> Integration client (Firecrawl / Solana RPC / ElevenLabs)
    |
    v
Typed result or typed application error
    |
    v
Stable JSON response
```

Every protected endpoint must perform authorization based on the authenticated session and current database/on-chain state. Never trust user IDs, roles, wallet addresses, amounts, or transaction status supplied only by the client.

## 5. Supabase and SQLx strategy

- Use Supabase PostgreSQL as the database and connect from Rust using SQLx.
- Keep the database URL server-side and use TLS.
- Select Supabase direct or pooler connection mode based on the deployment environment and connection limits.
- Use SQLx migrations in one clearly designated location; do not maintain competing migration histories in both `services/api/migrations` and `supabase/migrations` without an explicit ownership rule.
- Use transactions for multi-row state changes and idempotency constraints for transaction processing.
- Store token amounts as integer base units or exact decimal strings, never floating point.

**RLS caveat:** A direct SQLx/PostgreSQL connection does not automatically carry the end user's Supabase Auth JWT context. Before implementation, choose and test one of these patterns:

1. Rust performs strict per-request authorization and uses a least-privilege database role; RLS remains defense in depth where compatible.
2. The API sets supported transaction-scoped user claims/context before queries so RLS policies can evaluate the authenticated user.
3. Operations that specifically require Supabase-managed JWT context go through a supported Supabase API path.

Do not assume RLS is effective merely because policies exist. Add cross-user integration tests for the actual connection strategy. Never expose the service-role key to the frontend or use it as a substitute for application authorization.

## 6. Wallet authentication

1. Client requests a challenge for a wallet address.
2. API generates a cryptographically random, short-lived, single-use nonce.
3. Challenge binds the expected domain, wallet, issued time, expiry, and relevant network/context.
4. Wallet signs the challenge using the selected wallet adapter.
5. API verifies the signature with a maintained Rust implementation and consumes the nonce atomically.
6. API creates an application session.
7. Web uses secure HttpOnly/SameSite cookies where appropriate; native uses platform secure storage and a carefully designed token/session flow.

Never collect private keys or seed phrases. The exact SIWS/message format and signature verification crate are M0 decisions and must be tested against the wallet providers selected for web and native.

## 7. Solana transaction verification

For a transaction-confirmation request, the API must independently:

- validate the cluster/network and expected program ID;
- fetch the confirmed transaction from the expected RPC;
- inspect the actual instruction and account metas;
- verify required signer(s), agreement PDA, vault, mint, token program, amount, and destination;
- verify relevant resulting account state;
- persist the signature idempotently;
- update application state only after verification succeeds.

The client submitting a signature is a signal to inspect the transaction, not proof that it succeeded. The Anchor program remains the final authority for escrow rules.

### IDL consumption (added 2026-11-27)

The generated IDL lives at `programs/trustlink_escrow/target/idl/trustlink_escrow.json` (regenerate with `anchor idl build -o target/idl/trustlink_escrow.json` from `programs/trustlink_escrow`). It is a build artifact — do not hand-edit. The Rust API should load it (e.g. via `anchor-lang-idl`/`anchor-client`) to derive PDAs, encode instructions, and decode the `Agreement` account for `escrow_accounts`/`escrow_transactions` synchronization; the Expo frontend should consume the same JSON (or generated TS types via `anchor idl build -t`) when wallet transaction signing is implemented.

## 8. External integrations

### Firecrawl

Use a server-side Reqwest client. Add strict URL validation, DNS/IP checks, redirect limits, content and time limits, response-size limits, and rate limiting. Treat extracted page text as untrusted evidence and potential prompt injection. Preserve source URL and retrieval timestamp.

### ElevenLabs

Optional for the hackathon MVP. Use a provider abstraction and server-side secret handling. Voice must not authorize wallet actions or replace visible confirmation.

### Pollar and wallet providers

Wallet connection/onboarding is primarily a frontend integration. Keep wallet providers behind `WalletAdapter` interfaces with `.web` and `.native` implementations as needed. Do not couple the Rust API to a frontend SDK unless a concrete server-side capability requires it.

## 9. Background jobs

Research, chain indexing, and reconciliation may outlive an HTTP request. Do not rely on unbounded detached Tokio tasks. Use a durable queue or database-backed job table with:

- job state and lease/claim semantics;
- bounded retries and backoff;
- idempotency keys;
- dead-letter/terminal failure handling;
- observability and structured error records;
- safe restart behavior.

For the hackathon, a small worker process is acceptable if persistence, retry behavior, and restart limitations are documented.

## 10. API contract and errors

- Keep a versioned API prefix such as `/api/v1`.
- Publish an OpenAPI contract or another generated/validated API specification.
- Keep request/response DTOs distinct from SQLx database models.
- Use stable machine-readable error codes and safe human-readable messages.
- Do not expose SQL errors, stack traces, provider secrets, or internal backtraces.
- Define pagination, filtering, idempotency, and rate-limit behavior consistently.
- Keep the TypeScript API client synchronized with the Rust contract; generate types where practical rather than manually duplicating complex schemas.

## 11. Configuration and secrets

Expected server-only configuration may include:

- `DATABASE_URL`
- `SUPABASE_URL` (only if Supabase HTTP APIs are used)
- `SUPABASE_SERVICE_ROLE_KEY` only if a reviewed operation requires it
- `SOLANA_RPC_URL`
- `SOLANA_NETWORK`
- `TRUSTLINK_PROGRAM_ID`
- `FIRECRAWL_API_KEY`
- `ELEVENLABS_API_KEY` (optional)
- `SESSION_SECRET` or session-signing configuration
- `RUST_LOG`

Validate required configuration at startup and fail with a safe, actionable error. Never commit real `.env` files. Do not print secret values in logs.

## 12. Quality and security gates

Before a Rust API task is accepted:

- `cargo fmt --check` passes;
- `cargo clippy` passes without unexplained warnings;
- `cargo test` passes;
- `cargo check` and release build pass where relevant;
- handler, service, repository, and integration tests cover success and failure paths;
- authorization and cross-user access are tested;
- timeout, retry, idempotency, and worker restart behavior are tested where applicable;
- `Cargo.lock` is committed and dependencies are reviewed/scanned;
- no secrets, panics on expected error paths, or unbounded background tasks are introduced.

Only run tests after the developer has approved the code review, in accordance with `06-IDE-RULES.md`.

## 13. Deployment

Deploy the API as a separate Rust service/container. Configure:

- TLS termination and strict CORS origins;
- health/readiness endpoints;
- graceful shutdown;
- bounded request concurrency and database pool size;
- secrets from the host's secret manager;
- structured logs and request IDs;
- timeouts and monitoring;
- migrations as an explicit release step.

The frontend remains an Expo app deployed to web hosting and built for Android/iOS through EAS. Node.js remains part of the frontend toolchain; it is not the backend runtime.
