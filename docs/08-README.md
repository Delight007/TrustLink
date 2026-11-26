# TrustLink

**Know who you deal with. Agree with confidence. Transact securely.**

TrustLink is a transaction-protection workspace that combines public-information research, structured agreements, milestone coordination, and programmable Solana escrow. TradeGuard AI is its evidence-oriented research and transaction-analysis module.

> Hackathon MVP: focus on freelance and digital-service transactions. This repository is not a claim that every feature, country, currency, wallet, or legal workflow is production-ready.

## What TrustLink aims to do

1. Research a counterparty's public business presence.
2. Explain relevant findings with source links and limitations.
3. Help parties create and accept clear agreements.
4. Hold supported tokens in a Solana program-controlled escrow vault.
5. Coordinate milestone submissions and approvals.
6. Verify on-chain transactions before reflecting them in the app.
7. Organize dispute evidence and AI-assisted summaries without delegating decisions to AI.

## Technology

- Frontend: Expo, React Native, TypeScript, React Native Web, Expo Router
- Backend: Rust, Axum, Tokio, SQLx
- Data/auth/storage: Supabase
- Blockchain: Solana, Rust, Anchor
- Research: Firecrawl
- Optional voice: ElevenLabs
- Builds: EAS Build

See `docs/ARCHITECTURE.md` for detailed architecture and `docs/DESIGN-UI-UX-BRANDING.md` for the design system.

## Repository structure

```text
apps/app          Expo app for web and mobile
services/api      Rust + Axum API
programs/          Anchor programs
packages/          Shared types, validation, API and Solana clients
supabase/          SQL migrations and seed data
docs/              Product and engineering documentation
```

## Documentation map

- `00-MASTER-BUILD-PROMPT.md` — master instructions for AI coding assistants.
- `01-PRODUCT-REQUIREMENTS.md` — product goals, requirements, user journeys.
- `02-ARCHITECTURE.md` — system design, data model, APIs, chain flow.
- `03-DESIGN-UI-UX-BRANDING.md` — branding, UI/UX, design tokens, screens.
- `04-ROADMAP-AND-DELIVERABLES.md` — milestones and deliverables.
- `05-FEATURE-SPECIFICATIONS.md` — detailed feature behavior and acceptance criteria.
- `06-IDE-RULES.md` — mandatory code review and approval gates.
- `07-QA-AND-TESTING.md` — test strategy and living QA register.
- `09-SECURITY-REQUIREMENTS.md` — application and smart-contract security.
- `10-PROJECT-PLANNING.md` — task planning and project-manager workflow.
- `11-CYBERSECURITY-CHECKLIST.md` — threat review and security verification.
- `12-DECISIONS-LOG.md` — architectural/product decisions.

## Getting started

The exact commands depend on the workspace files and pinned dependency versions. The frontend uses the Node.js/pnpm toolchain; the API is built and run with Cargo; the Anchor program uses its own Anchor toolchain. Do not assume the repository is configured until the initial setup milestone is complete.

Expected local prerequisites:
- Node.js LTS compatible with the pinned Expo SDK (frontend tooling only).
- Rust stable toolchain compatible with the selected Axum/SQLx dependencies and Anchor toolchain.
- pnpm version pinned in `package.json` / `packageManager`.
- Rust toolchain.
- Solana CLI.
- Anchor CLI compatible with the program.
- Supabase CLI if using local Supabase.
- Android Studio/emulator for Android testing.
- EAS account for cloud native builds.

### Environment variables

Create local `.env` files from `.env.example`. Never commit real secrets.

Likely Rust API variables:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (only where appropriate)
- `SUPABASE_SERVICE_ROLE_KEY` only if a reviewed server-side Supabase operation explicitly requires it; never use it as a replacement for authorization.
- `DATABASE_URL` if direct database access is used
- `SOLANA_RPC_URL`
- `SOLANA_NETWORK`
- `TRUSTLINK_PROGRAM_ID`
- `FIRECRAWL_API_KEY`
- `ELEVENLABS_API_KEY` (optional)
- `SESSION_SECRET`
- `RUST_LOG`

Frontend variables must be explicitly marked public and must never contain service-role keys or provider secrets.

## Development principles

- Read `00-MASTER-BUILD-PROMPT.md` and `06-IDE-RULES.md` before using an AI coding assistant.
- Implement one feature at a time.
- Get code review approval before testing.
- Get test approval before moving to the next task.
- Update the QA and planning documents as work is completed.
- Never use real funds during hackathon testing.

## Security notice

TrustLink is not a guarantee against fraud, non-performance, or loss. Public information can be incomplete or misleading. Smart contracts enforce programmed rules but cannot independently determine whether off-chain work is satisfactory. AI output is advisory and may be wrong.

Do not deploy an escrow program for production use without independent security review/audit and clear legal, operational, and dispute procedures.

## Current status

Initial documentation baseline. Update milestone and feature statuses as implementation proceeds.
