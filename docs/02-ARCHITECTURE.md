# TrustLink — Technical Architecture

## 1. Architecture decision

Use a **polyglot monorepo** with one Expo/TypeScript frontend for web and mobile, a separate **Rust + Axum API**, shared TypeScript packages, Supabase for application data, and a separate Rust + Anchor program for escrow. Node.js is required for frontend tooling only; it is not the backend runtime.

A single frontend codebase means shared product UI and logic. It does not mean forcing browser-only and native-only SDKs into one implementation. Use platform adapters.

## 2. System overview

```text
 Web browser                 Android / iOS
      |                           |
      +------ Expo app / React Native / React Native Web ------+
                         Expo Router                            |
                              |                                 |
                    Shared features and UI                      |
                              |                                 |
                    API client / wallet adapters                |
                              |                                 |
                     Rust + Axum API                     |
             +----------------+----------------+                |
             |                |                |                |
         Supabase          Firecrawl       ElevenLabs           |
       Auth/Postgres       research         voice               |
       Storage/Realtime                                         |
             |                                                   |
             +------ Chain indexer / transaction verifier ------+
                              |
                         Solana RPC
                              |
                     Anchor escrow program
                              |
                     PDA-controlled vault
```

## 3. Repository layout

```text
trustlink/
├── apps/
│   ├── app/                         # Expo: web, Android, iOS
│   │   ├── app/                     # Expo Router routes
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── features/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   ├── providers/
│   │   │   ├── theme/
│   │   │   └── platform/
│   │   ├── assets/
│   │   └── app.json
├── services/
│   └── api/                         # Rust + Axum API
│       ├── Cargo.toml
│       ├── migrations/              # SQLx migrations (if managed here)
│       └── src/
│           ├── main.rs
│           ├── config/
│           ├── routes/
│           ├── handlers/
│           ├── middleware/
│           ├── models/
│           ├── services/
│           ├── repositories/
│           ├── integrations/
│           ├── jobs/
│           ├── errors/
│           └── state.rs
├── programs/
│   └── trustlink_escrow/             # Anchor program
├── packages/
│   ├── shared-types/
│   ├── validation/
│   ├── api-client/
│   ├── solana-client/
│   └── config/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── docs/                             # These project documents
├── .env.example
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## 4. Frontend

- Expo + React Native + TypeScript.
- Expo Router for navigation and deep links.
- React Native Web for browser rendering.
- Shared components and design tokens in the app workspace or a shared UI package.
- TanStack Query for API data, caching, retries, and invalidation.
- Zustand only for transient client state.
- React Hook Form + Zod for frontend form validation. Backend validation remains authoritative and is implemented in Rust.
- Keep route files thin; feature logic belongs in feature modules.
- Use `.web.tsx`, `.native.tsx`, and where useful `.ios.tsx`/`.android.tsx` for platform differences.

### Platform adapters
Create interfaces such as `WalletAdapter`, `FilePickerAdapter`, `NotificationAdapter`, and `VoiceAdapter`. Provide web and native implementations. A platform adapter must expose the same app-facing contract even if its internals differ.

## 5. Rust API architecture

### Runtime and core libraries

- **Axum**: HTTP routing, extractors, middleware integration.
- **Tokio**: async runtime and task execution.
- **SQLx**: asynchronous PostgreSQL access, connection pooling, compile-time checked queries where practical, and SQL migrations.
- **Serde**: request/response serialization.
- **Reqwest**: outbound HTTP clients for Firecrawl, ElevenLabs, and other REST providers.
- **Tower / tower-http**: middleware such as tracing, CORS, timeout, and request limits.
- **Tracing**: structured logs, spans, and request correlation.
- **OpenAPI tooling**: publish a maintained API contract; evaluate Rust tooling before choosing a generator.

Choose exact crate versions only after checking current compatibility and pin them in `Cargo.lock`. Do not copy arbitrary version numbers from examples.

### Suggested Rust service layout

```text
services/api/
├── Cargo.toml
├── migrations/
└── src/
    ├── main.rs
    ├── config/          # validated environment configuration
    ├── state.rs         # shared application state / dependency wiring
    ├── routes/          # Axum routers and route composition
    ├── handlers/        # HTTP boundary; thin handlers only
    ├── middleware/      # auth, request IDs, limits, tracing
    ├── models/          # transport DTOs; do not conflate with DB models
    ├── domain/           # domain types and business rules
    ├── services/         # use cases and orchestration
    ├── repositories/    # SQLx queries and persistence
    ├── integrations/    # Firecrawl, ElevenLabs, Solana RPC/provider clients
    ├── jobs/            # research, indexing, reconciliation workers
    └── errors/          # typed internal and public API errors
```

Keep HTTP handlers thin. Business rules belong in domain/services; SQL belongs in repositories. External provider response types must not leak directly into public API contracts.

### Database and Supabase access

The API connects to Supabase PostgreSQL using SQLx and a server-side connection string. Store credentials only in the API environment. Use TLS and a pool size appropriate to the database connection limit; use Supabase's supported connection mode (direct or pooler) appropriate to the deployment.

Because direct SQLx connections do not automatically inherit a Supabase Auth user's JWT context, do not assume Supabase RLS will automatically identify the end user. Choose and document one explicit pattern before implementation:

1. Use a least-privilege database role and enforce authorization in the Rust service, optionally setting transaction-scoped JWT claims for RLS where supported; or
2. Use a supported Supabase API/Auth path for operations that need Supabase-managed user context.

Test cross-user access. Never use the service-role key as a substitute for authorization. Keep RLS as defense in depth where the selected connection model supports it.

### Authentication

Use a wallet-signature challenge with a cryptographically random, short-lived, single-use nonce. Verify the signature in Rust, bind the challenge to the expected domain, wallet, and expiry, then issue a secure application session. Do not store private keys or seed phrases. Document web cookie and native secure-storage behavior separately.

### Provider integrations

- Firecrawl and ElevenLabs are called server-side through bounded Reqwest clients.
- Add timeouts, retries only for safe/idempotent operations, response-size limits, typed provider errors, and rate limits.
- Keep provider keys in server secrets.
- Treat crawled text and provider responses as untrusted data.
- Keep Pollar and wallet SDKs in the frontend/platform adapter layer unless a specific server API use case is proven.

### Background work

Do not spawn unbounded detached Tokio tasks from request handlers. For durable research, indexing, and reconciliation, use a persistent job/queue strategy or a database-backed job table with leases, retries, idempotency, and observability. The MVP may begin with a bounded worker process, but its failure/restart behavior must be documented.

## 6. Backend modules

- `auth`: wallet challenge, signature verification, session lifecycle.
- `profiles`: profile and wallet metadata.
- `tradeguard`: research orchestration, evidence normalization, report generation.
- `agreements`: agreement versions, invitations, acceptance.
- `milestones`: submissions, review actions, evidence links.
- `escrow`: transaction preparation, verification, status reads.
- `disputes`: dispute lifecycle, messages, evidence, AI summaries.
- `notifications`: in-app and push notification orchestration.
- `chain-indexer`: confirmed transaction ingestion and reconciliation.
- `audit`: security-sensitive event history.

Use Axum routes/handlers for HTTP boundaries, domain services for use cases, SQLx repositories for persistence, and typed integration clients behind service interfaces. Do not let route handlers contain business logic.

## 7. Data ownership

### Supabase owns
- profiles and app preferences;
- agreement content and version history;
- milestone metadata and submissions;
- private evidence metadata and storage paths;
- TradeGuard reports and evidence references;
- dispute messages and workflow state;
- notification records;
- indexed transaction references and processing state.

### Solana owns
- escrow custody;
- program-enforced agreement/escrow state;
- deposits and releases;
- on-chain transaction history.

The database is a convenient application index, not the source of truth for fund custody. Reconcile database state with chain state.

## 8. Suggested data model

Core tables:
- `profiles(id, username, display_name, avatar_path, created_at)`
- `wallets(id, user_id, address, network, provider, verified_at)`
- `agreements(id, creator_id, title, description, status, currency, amount_base_units, current_version, created_at)`
- `agreement_participants(id, agreement_id, user_id, role, invitation_status, accepted_at)`
- `agreement_versions(id, agreement_id, version, terms_json, terms_hash, created_by, created_at)`
- `milestones(id, agreement_id, position, title, description, amount_base_units, deadline, status)`
- `submissions(id, milestone_id, submitted_by, description, created_at)`
- `evidence_files(id, agreement_id, milestone_id, uploader_id, storage_path, mime_type, checksum, created_at)`
- `escrow_accounts(id, agreement_id, network, program_id, agreement_pda, vault_address, token_mint)`
- `escrow_transactions(id, agreement_id, signature, action, network, confirmation_status, verified_at)`
- `tradeguard_reports(id, requested_by, subject, status, summary_json, retrieved_at)`
- `tradeguard_evidence(id, report_id, source_url, evidence_type, excerpt, retrieved_at)`
- `disputes(id, agreement_id, opened_by, reason, status, created_at)`
- `dispute_messages(id, dispute_id, sender_id, body, created_at)`
- `trust_reviews(id, agreement_id, reviewer_id, reviewee_id, rating, text, created_at)`
- `notifications(id, user_id, type, payload, read_at, created_at)`
- `audit_events(id, actor_id, action, resource_type, resource_id, metadata, created_at)`

Use UUIDs for application records. Store token values as integer base units or exact decimal strings. Never use floating point for money. Store network, program ID, mint, account addresses, and transaction signature explicitly.

## 9. Anchor program design

Candidate instructions:
- `initialize_agreement`
- `accept_agreement`
- `fund_escrow`
- `submit_milestone` (on-chain only if required; otherwise metadata may remain off-chain)
- `approve_milestone`
- `release_milestone`
- `raise_dispute`
- `resolve_dispute`
- `cancel_agreement`
- `refund_escrow`

Core accounts:
- Agreement PDA: parties, amount, mint, terms hash, state, deadlines, counters.
- Vault authority PDA.
- Token vault owned by the PDA authority.
- Buyer and seller token accounts.
- Mint and token program accounts.

Before implementation, decide whether milestones are represented as separate PDAs or bounded fields in the agreement account. Avoid unbounded account growth.

Security invariants:
- Only authorized parties can perform their actions.
- Validate token mint and token program.
- Validate destination token-account ownership.
- Enforce exact agreed amount and milestone totals.
- Prevent duplicate release and arithmetic overflow.
- Disallow normal release while disputed.
- Define deterministic cancellation, expiry, and refund rules.
- Use checked arithmetic.
- Test adversarial sequences and account substitution.

## 10. Transaction lifecycle

1. API validates the user's session and agreement permissions.
2. API/client derives expected PDAs and transaction parameters from trusted configuration.
3. Wallet displays the transaction for user review and signs it.
4. Transaction is submitted to Solana.
5. Verifier waits for the configured commitment level.
6. Verifier fetches the transaction and checks program ID, instruction, signer, accounts, mint, amount, and agreement PDA.
7. Verifier records the signature idempotently.
8. Application status is updated only after verification.
9. Background reconciliation checks indexed state against on-chain account state.

Never mark an escrow funded because a frontend sent a signature string.

## 11. API outline

- `POST /api/v1/auth/wallet/challenge`
- `POST /api/v1/auth/wallet/verify`
- `GET /api/v1/me`
- `POST /api/v1/tradeguard/research`
- `GET /api/v1/tradeguard/reports/:reportId`
- `POST /api/v1/agreements`
- `GET /api/v1/agreements/:agreementId`
- `POST /api/v1/agreements/:agreementId/invite`
- `POST /api/v1/agreements/:agreementId/accept`
- `POST /api/v1/agreements/:agreementId/escrow/prepare`
- `POST /api/v1/escrow/confirm`
- `POST /api/v1/milestones/:milestoneId/submit`
- `POST /api/v1/milestones/:milestoneId/approve`
- `POST /api/v1/disputes`
- `GET /api/v1/disputes/:disputeId`

Every endpoint must define authentication, authorization, validation, rate limits, idempotency needs, and error shape.

## 12. Deployment topology

- Expo web: deploy to a static/web hosting provider that supports the Expo web output.
- API: deploy the Rust/Axum service as a separate container or supported Rust service. Configure health checks, graceful shutdown, TLS termination, secrets, and database pool limits.
- Supabase: managed Postgres/Auth/Storage.
- Solana program: devnet for hackathon; mainnet only after audit and operational readiness.
- Native apps: EAS Build and appropriate store/release processes.
- Secrets: hosting provider secret store, never committed to Git.

## 13. Architecture decision records

Record material decisions in `docs/decisions/` with context, options, decision, consequences, and date. Do not silently swap core frameworks, databases, chains, wallet providers, or account models.
