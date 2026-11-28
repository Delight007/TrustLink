# TrustLink — Testing and QA Plan

This is a living test register. Update it after each feature is tested. Record the date, build/commit, environment, test evidence, defects, and retest result.

## 1. Quality gates

A feature cannot be marked `Tested` merely because it compiles.

Required gates:
1. Developer code review approved.
2. Relevant automated tests pass.
3. Type-check and lint pass for affected workspace.
4. Manual acceptance test completed where UI/user flow is involved.
5. Security/authorization checks completed where data or funds are involved.
6. Known limitations and defects recorded.

## 2. Test levels

### Unit tests
- validation schemas;
- amount conversion and precision;
- agreement state transitions;
- milestone total calculations;
- URL normalization and SSRF rules;
- risk rule evaluation;
- transaction parsing and verification helpers.

### Rust API tests
- Unit tests for domain rules and typed validation.
- Axum handler/router tests using in-process requests.
- SQLx repository integration tests against an isolated PostgreSQL test database.
- Authentication nonce, signature verification, expiry, replay, and session tests.
- Reqwest provider-client tests with mocked HTTP responses, timeouts, malformed payloads, and rate limits.
- Worker retry, lease, idempotency, and restart/reconciliation tests.

### Integration tests
- Rust API + Supabase/PostgreSQL;
- RLS and authorization;
- wallet challenge lifecycle;
- Firecrawl adapter with mocked provider responses;
- file upload/access rules;
- chain verifier with fixtures and devnet tests.

### Smart-contract tests

Executed 2026-11-27 on WSL2 (Rust 1.89.0 host, platform-tools v1.53, anchor-lang/anchor-spl 1.2.2, LiteSVM 0.10.0):

- Command: `cd programs/trustlink_escrow && cargo test`
- Result: **4/4 LiteSVM tests pass** — `initialize_sets_state_and_vault`, `full_lifecycle_fund_release_complete`, `cancel_refunds_unreleased_to_buyer`, `rejects_invalid_transitions`.
- Build: `cargo build-sbf` produces `target/deploy/trustlink_escrow.so`; `anchor idl build` produces `target/idl/trustlink_escrow.json`.
- Known gap: `anchor build` currently panics (see blocker log); `anchor-cli` 1.1.2 pins platform-tools `v1.52` while the installed Solana toolchain defaults to `v1.53`.

Still to cover (from the checklist above): wrong mint, wrong token account, release-while-disputed (after M8), arithmetic boundaries, and account-substitution cases beyond the current suite.

### End-to-end tests
- wallet connect/auth;
- create agreement;
- invite and accept;
- fund devnet escrow;
- submit milestone;
- approve and release;
- inspect verified transaction history.

### Manual UX checks
- desktop widths;
- tablet;
- narrow mobile;
- Android device/emulator;
- keyboard-only web navigation;
- screen reader labels;
- loading/empty/error/offline states.

## 3. Feature test register

| Feature | Automated tests | Manual test | Security test | Status | Evidence / defect |
|---|---|---|---|---|---|
| Wallet authentication | Not run | Not run | Not run | Not started | |
| Profiles | Not run | Not run | Not run | Not started | |
| TradeGuard research | Not run | Not run | Not run | Not started | |
| Agreement creation/versioning | Not run | Not run | Not run | Not started | |
| Invitation/acceptance | Not run | Not run | Not run | Not started | |
| Anchor initialization | LiteSVM (4/4 pass, 2026-11-27) | Not run | Partial (see below) | In review | `cargo test` in `programs/trustlink_escrow`; PDA/state/vault assertions pass |
| Escrow funding | LiteSVM lifecycle test (2026-11-27) | Not run | Partial | In review | fund→release→complete and cancel-refund covered; over-funding cap and missing-ATA edge cases open |
| Chain verification | Not run | Not run | Not run | Not started | |
| Milestone submission | Not run | Not run | Not run | Not started | |
| Milestone release | LiteSVM release/cancel tests (2026-11-27) | Not run | Partial | In review | release bounds and terminal states tested; dispute gating deferred to M8 |
| Disputes | Not run | Not run | Not run | Deferred | |
| Notifications | Not run | Not run | Not run | Not started | |

## 4. Test case template

Copy this for each feature:

```text
Feature ID:
Feature name:
Build/commit:
Environment:
Tester:
Date:

Preconditions:
Test data:

Steps:
1.
2.
3.

Expected result:
Actual result:

Automated tests:
- Command:
- Result:

Manual result: Pass / Fail / Blocked
Security result: Pass / Fail / Not applicable
Accessibility result: Pass / Fail / Not applicable

Defects:
- ID:
- Severity:
- Reproduction:
- Expected:
- Actual:

Evidence:
Retest:
Final status: Not started / In progress / In review / Tested / Blocked
Developer approval:
```

## 5. Severity

- **Critical:** unauthorized fund movement, private-key exposure, cross-user private data access, exploitable contract flaw.
- **High:** incorrect escrow amount/status, bypassed authorization, corrupted agreement state, major workflow unavailable.
- **Medium:** important feature malfunction with workaround, significant UX failure, incomplete evidence.
- **Low:** minor visual issue, non-blocking copy/layout defect.

Critical and high defects block release.

## 6. Release checklist

- [ ] TypeScript checks pass.
- [ ] Lint/format checks pass.
- [ ] API tests pass.
- [ ] Frontend tests pass.
- [ ] Anchor tests pass.
- [ ] RLS policies tested with different users.
- [ ] Escrow transactions verified from chain data.
- [ ] Duplicate processing is safe.
- [ ] No secrets in repository or client bundle.
- [ ] Error states and retry paths tested.
- [ ] Mobile and web smoke tests pass.
- [ ] Accessibility basics checked.
- [ ] README and known limitations updated.
- [ ] Demo uses test wallets and devnet assets only.
