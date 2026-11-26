# TrustLink — Cybersecurity Review Checklist

Use this checklist for threat modelling and security reviews. A checked item must have evidence (test, configuration, review, or operational procedure), not merely an intention.

## 1. Assets to protect

- [ ] User sessions and wallet ownership records
- [ ] Agreement terms and participant identities
- [ ] Escrow funds and token vaults
- [ ] Private milestone submissions and evidence
- [ ] Dispute messages and case material
- [ ] Supabase credentials and provider API keys
- [ ] Firecrawl research requests and results
- [ ] Admin/operator access
- [ ] Build, deployment, and signing credentials
- [ ] Rust API secrets, database pool credentials, and dependency supply chain

## 2. Threat actors and abuse cases

- [ ] Malicious buyer or seller
- [ ] Account/session thief
- [ ] Impersonator using a copied business website
- [ ] Malicious website containing prompt injection
- [ ] Attacker attempting SSRF through a research URL
- [ ] Attacker uploading malicious files
- [ ] User attempting to access another agreement
- [ ] User attempting to forge escrow status
- [ ] Malicious or compromised dependency
- [ ] Compromised admin/service credential
- [ ] Bot abusing research, invitation, or auth endpoints

## 3. Abuse-case checklist

### Identity and access
- [ ] Can a user replay a wallet challenge?
- [ ] Can one user impersonate another wallet?
- [ ] Can an expired session still perform actions?
- [ ] Can a non-participant read an agreement or evidence?
- [ ] Can a user change their role in a request body?
- [ ] Are admin actions restricted and audited?

### Escrow and chain
- [ ] Can the wrong mint be deposited?
- [ ] Can an attacker substitute a destination token account?
- [ ] Can release exceed the funded amount?
- [ ] Can the same milestone release twice?
- [ ] Can a disputed agreement still release normally?
- [ ] Can an arbitrary signature mark escrow as funded?
- [ ] Can an old or wrong-network transaction be accepted?
- [ ] Are timeout and refund edge cases tested?

### TradeGuard and AI
- [ ] Can a research URL reach internal/private IP addresses?
- [ ] Can redirects bypass URL checks?
- [ ] Can a crawled page inject instructions into the model?
- [ ] Can unsupported claims appear without sources?
- [ ] Can a report wrongly label someone as criminal/fraudulent?
- [ ] Can AI initiate a transaction or privileged action?

### Files and data
- [ ] Can a user upload executable or oversized content?
- [ ] Can another participant access private evidence?
- [ ] Are signed URLs short-lived?
- [ ] Are secrets or private content present in logs?
- [ ] Is data retention defined?
- [ ] Can a user enumerate private record IDs?

## 4. Security controls

- [ ] Wallet challenge nonce is random, single-use, and expires.
- [ ] Server-side authorization is applied to every protected operation.
- [ ] Supabase RLS is enabled and tested.
- [ ] Secrets are stored in managed secret storage.
- [ ] API validation and rate limiting are enabled.
- [ ] CORS is restricted to known origins.
- [ ] Security headers are configured.
- [ ] Upload allowlist, size limits, and private storage are configured.
- [ ] Firecrawl URL validation and SSRF defenses are tested.
- [ ] AI output is schema-validated and source-grounded.
- [ ] Chain transaction verification is independent of client state.
- [ ] Escrow program tests cover adversarial cases.
- [ ] Audit events exist for sensitive actions.
- [ ] Monitoring and alerting cover errors and suspicious activity.
- [ ] Rust dependencies are reviewed and scanned; Cargo.lock is committed for reproducible builds.
- [ ] API handles graceful shutdown, bounded concurrency, request timeouts, and database pool exhaustion safely.
- [ ] Backup and restore procedure exists.
- [ ] Incident response owner and steps are documented.

## 5. Risk register

| Risk | Likelihood | Impact | Mitigation | Owner | Status |
|---|---|---|---|---|---|
| Smart-contract vulnerability | Medium | Critical | Tests, review, audit before production | | Open |
| Forged funding status | Medium | High | Independent transaction verifier | | Open |
| RLS policy mistake | Medium | High | Multi-user authorization tests | | Open |
| SSRF via research URL | Medium | High | URL/DNS/redirect validation | | Open |
| AI prompt injection | High | Medium | Treat retrieved text as untrusted; schema and tool isolation | | Open |
| Evidence leakage | Medium | High | Private storage, RLS, signed URLs | | Open |
| API key exposure | Medium | High | Secret manager and build scanning | | Open |

## 6. Incident response outline

1. Triage severity and affected assets.
2. Stop or disable affected workflow where safe.
3. Preserve logs and transaction evidence.
4. Revoke compromised sessions/keys.
5. Notify responsible operators and affected users as legally required.
6. Assess on-chain exposure; follow documented program controls.
7. Patch, test, and independently review the fix.
8. Restore service gradually.
9. Document root cause and prevention actions.

Never promise that a pause switch or admin action can recover funds unless the deployed program explicitly supports it.
