# TrustLink — Product and Architecture Decisions Log

Record important decisions here. Do not silently change a decision with wide impact.

## ADR-001 — Shared web and mobile frontend

**Status:** Proposed baseline  
**Decision:** Use Expo + React Native + React Native Web + Expo Router.

**Context:** The product needs web, Android, and iOS experiences while sharing most UI and business logic.

**Alternatives:** Separate Next.js and React Native applications; Flutter; a web-only responsive application.

**Rationale:** Expo provides a shared React/TypeScript development model and platform-specific adapters. This aligns with the developer's existing React/TypeScript experience.

**Consequences:** Some integrations (wallets, files, audio, notifications) need platform-specific implementations. Verify SDK compatibility before depending on partner libraries.

## ADR-002 — Rust API instead of Node.js/Express

**Status:** Accepted by product owner; implementation baseline  
**Decision:** Use a separate Rust + Axum API service under `services/api`, with Tokio for asynchronous execution and SQLx for PostgreSQL access. Do not build an Express, NestJS, or Fastify backend.

**Rationale:** The project owner explicitly selected Rust for the off-chain backend. Rust also aligns with the Solana/Anchor ecosystem while keeping the API and on-chain program separate, with distinct runtime and security responsibilities.

**Consequences:** The repository is polyglot: Node.js/pnpm remains for Expo frontend tooling, while Cargo builds and tests the API. The API requires Rust deployment, typed API contracts, database connection management, and an explicit Supabase RLS/auth-context design. Firecrawl and ElevenLabs integrations use server-side HTTP clients unless a maintained Rust SDK is verified.

**Boundaries:** Axum handles application APIs, authentication, provider orchestration, persistence, and chain verification. Anchor enforces on-chain escrow custody and program rules. The API cannot bypass wallet signatures or Anchor authorization.

## ADR-003 — Supabase for app data

**Status:** Proposed baseline  
**Decision:** Use Supabase Postgres, Auth, Storage, and selected Realtime features.

**Rationale:** Managed Postgres and integrated services reduce hackathon infrastructure work.

**Consequences:** RLS policies and authorization tests are mandatory. Service-role credentials remain server-only.

## ADR-004 — Solana Anchor escrow

**Status:** Proposed baseline  
**Decision:** Use an Anchor program to control escrow vaults and enforce payment rules.

**Rationale:** Escrow custody and release conditions should be enforced on-chain rather than represented only by a database status.

**Consequences:** Contract correctness, transaction verification, token selection, and audit readiness are critical.

## ADR-005 — TradeGuard is a TrustLink module

**Status:** Proposed baseline  
**Decision:** TradeGuard AI is integrated into the TrustLink product rather than shipped as a separate application.

**Rationale:** Research should inform the agreement and transaction workflow.

**Consequences:** Reports must be connected to a transaction context and preserve evidence provenance.

## ADR-006 — AI is advisory, not an escrow authority

**Status:** Accepted product principle  
**Decision:** AI may research, explain, summarize, and identify missing information. It cannot authorize or execute fund movement or make binding dispute decisions.

**Rationale:** AI output can be incomplete or wrong; financial actions require explicit user authorization and program rules.

**Consequences:** Human review and wallet signatures remain part of consequential workflows.

## ADR-007 — Anchor build workflow on WSL (2026-11-27)

**Status:** Accepted interim workflow; `anchor build` repair in progress  
**Decision:** Build the escrow program with `cargo build-sbf` and generate the IDL with `anchor idl build` until `anchor build` is repaired. Do not fabricate the IDL.

**Rationale:** `anchor-cli` 1.1.2 hardcodes `cargo build-sbf --tools-version v1.52`, but the installed Solana/Agave toolchain (solana-cli 4.0.2, cargo-build-sbf 4.0.0) defaults to platform-tools `v1.53`. Only `v1.53` platform-tools were installed; the stale partial `v1.52` cache made cargo-build-sbf panic at `toolchain.rs:357` (`Option::unwrap` on empty rustc version string). `cargo build-sbf` (default v1.53) and `anchor idl build` (host-side `idl-build` feature compile, no SBF toolchain needed) both work.

**Consequences:** `target/deploy/trustlink_escrow.so` and `target/idl/trustlink_escrow.json` are the canonical artifacts. The program `idl-build` feature must include `anchor-spl/idl-build`. Program ID `5wUfiHL5SnqWVJXWLohaz9E2Jon4NbhhnjqLfz1SQpwS` was regenerated via `anchor keys sync` to match the generated keypair (no deployment existed yet). LiteSVM tests run via `cargo test` in `programs/trustlink_escrow`.

**Open follow-up:** provision platform-tools `v1.52` (anchor-cli 1.1.2's pinned version, ~519 MB) or evaluate anchor-cli 1.2.x (requests `v1.57` tools) so `anchor build` works end-to-end.

## Open decisions

- Final devnet token mint and token program.
- Agreement and milestone PDA layout.
- Escrow timeout, cancellation, and refund rules.
- Dispute resolver model and authority.
- Exact wallet provider strategy on web and native.
- SQLx-to-Supabase connection strategy and how transaction-scoped user context/RLS will be applied.
- Durable job queue strategy for research and chain reconciliation.
- Rust crate versions and deployment target after compatibility validation.
- Pollar SDK compatibility and role in authentication/onboarding.
- Whether ElevenLabs is included in the hackathon demo.
- Hosting providers and environment topology.
