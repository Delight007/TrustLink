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
- happy-path funding and release;
- wrong signer;
- wrong mint;
- wrong amount;
- wrong token account;
- unauthorized participant;
- duplicate funding/release;
- release during dispute;
- invalid cancellation/refund;
- arithmetic boundaries;
- account substitution and PDA derivation.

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
| Anchor initialization | Not run | Not run | Not run | Not started | |
| Escrow funding | Not run | Not run | Not run | Not started | |
| Chain verification | Not run | Not run | Not run | Not started | |
| Milestone submission | Not run | Not run | Not run | Not started | |
| Milestone release | Not run | Not run | Not run | Not started | |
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
