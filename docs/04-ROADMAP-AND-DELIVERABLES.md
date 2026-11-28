# TrustLink — Roadmap, Milestones and Deliverables

**Planning horizon:** 3-day hackathon build, followed by optional post-hackathon hardening.  
**Rule:** each task is reviewable and approval-gated. Dates are planning targets, not permission to skip quality gates.

## 1. Delivery strategy

Build one complete, reliable vertical slice before adding optional features:

**Research a counterparty → create and accept an agreement → fund real devnet escrow → submit a milestone → approve and release funds → verify the transaction.**

The demo should prove the product's core value, not the number of screens.

## 2. Milestones

### M0 — Scope and repository foundation
**Deliverables**
- Confirmed MVP scope and acceptance criteria.
- Monorepo/workspaces created.
- Expo app starts on web and a native target.
- Rust/Axum API starts locally with a health endpoint.
- SQLx database connection and migration strategy are verified.
- Supabase project and initial migration.
- Environment variable validation and `.env.example`.
- Formatting, lint, type-check, and basic CI.

**Exit criteria**
- Fresh clone setup documented.
- `typecheck`, `lint`, and app/API startup succeed.
- No secrets committed.

### M1 — Design foundation and app shell
**Deliverables**
- Brand direction, logo placeholder/mark, and design tokens.
- Responsive web shell and mobile navigation.
- Button, field, card, badge, alert, loading, and empty-state primitives.
- Auth route placeholders and dashboard shell.

**Exit criteria**
- Screens render at desktop and mobile widths.
- Keyboard focus and touch target basics work.
- No feature screen invents its own styling system.

### M2 — Authentication and profiles
**Deliverables**
- Wallet challenge and signature verification.
- Secure session handling.
- Profile basics and linked wallet.
- Protected route/API middleware.
- RLS policies for user-owned profile data.

**Exit criteria**
- Invalid/expired/replayed challenges fail.
- User cannot impersonate another wallet.
- No private keys or seed phrases are requested or stored.

### M3 — TradeGuard research
**Deliverables**
- Research request UI and API.
- Backend URL validation and Firecrawl integration.
- Normalized source/evidence records.
- Rules-based checks plus structured AI explanation.
- Report UI with timestamp, sources, limitations, and confidence language.

**Exit criteria**
- Every material finding is sourced or labelled as interpretation.
- Prompt-injection content in a crawled page cannot change system behavior.
- Invalid/internal URLs are rejected.
- Research failure and partial-result states work.

### M4 — Agreements
**Deliverables**
- Agreement schema and versioning.
- Agreement creation flow.
- Milestone and amount validation.
- Invitation/share flow.
- Acceptance of an exact version.
- Agreement detail and activity timeline.

**Exit criteria**
- Parties and roles are enforced server-side.
- Accepted terms cannot be silently edited.
- Milestone totals equal the agreement amount.
- Unauthorized users cannot view private agreement data.

### M5 — Anchor escrow
**Deliverables**
- Anchor program accounts and instructions.
- PDA and token vault derivation.
- Devnet deployment.
- Automated program tests.
- Transaction preparation and client signing flow.

**Exit criteria**
- Only authorized parties can invoke valid actions.
- Wrong mint, amount, destination, signer, or agreement fails.
- Duplicate release and release while disputed fail.
- Refund/cancellation behavior is explicitly tested.
- No production deployment claim is made without audit.

### M6 — Chain verification and milestone lifecycle
**Deliverables**
- Backend transaction verifier/indexer.
- Idempotent signature processing.
- Escrow status synchronization.
- Milestone submission with evidence.
- Buyer approval and release flow.
- Transaction history and explorer links.

**Exit criteria**
- Database status changes only after chain verification.
- Duplicate webhook/job processing is safe.
- Reconciliation detects mismatches.
- UI distinguishes submitted, pending, confirmed, and failed.

### M7 — Demo readiness and quality
**Deliverables**
- End-to-end happy-path test.
- Key failure-path tests.
- Responsive review on web and Android.
- Security checklist and RLS review.
- Demo seed data clearly marked as sample.
- Deployment, README, architecture, and demo script.
- Known limitations documented.

**Exit criteria**
- A new evaluator can follow the demo without private instructions.
- No critical/high unresolved security issue in the demo scope.
- Demo environment and devnet wallets/tokens are ready.
- All claims in the presentation match implemented behavior.

## 3. Optional post-hackathon milestones

### M8 — Dispute workflow
- Dispute opening, messages, evidence upload.
- AI case summary and missing-evidence checklist.
- Human/contractual resolution process.
- Program rules for any resulting fund movement.

### M9 — Trust Passport
- Verified wallet ownership.
- Completed transaction attestations.
- Reviews tied to completed agreements.
- Privacy controls and abuse prevention.

### M10 — Voice and mobile polish
- ElevenLabs voice assistant.
- Mobile wallet adapter refinement.
- Push notifications and deep links.
- Accessibility and offline resilience.

### M11 — Production readiness
- Smart-contract audit.
- Threat modelling and penetration testing.
- Legal/privacy review.
- Incident response, monitoring, backups.
- Supported-country, token, and fiat-rail verification.

## 4. Priority definitions

- **P0 / Must:** required for the core demo and safe execution.
- **P1 / Should:** improves the demo materially but can be reduced.
- **P2 / Could:** optional if time remains.
- **Later:** post-hackathon.

## 5. Delivery tracker

Update this table after each approved task.

| Milestone | Status | Owner | Evidence / link | Blocker |
|---|---|---|---|---|
| M0 Foundation | Not started | Developer | | |
| M1 Design and shell | Not started | Developer | | |
| M2 Auth and profiles | Not started | Developer | | |
| M3 TradeGuard | Not started | Developer | | |
| M4 Agreements | Not started | Developer | | |
| M5 Anchor escrow | In progress | Developer | Program + LiteSVM tests + IDL built 2026-11-27; `anchor build` toolchain issue open | |
| M6 Verification and milestones | Not started | Developer | | |
| M7 Demo readiness | Not started | Developer | | |

Allowed status values: `Not started`, `In progress`, `In review`, `Blocked`, `Done`.

## 6. Scope protection

If behind schedule, cut in this order:
1. Voice assistant.
2. Trust Passport and public reviews.
3. Advanced dispute AI.
4. Push notifications.
5. Complex analytics and decorative dashboard widgets.

Do not cut:
- on-chain transaction verification;
- authorization and RLS;
- escrow program safety checks;
- evidence/source provenance in TradeGuard;
- approval gates and tests;
- the end-to-end demo path.
