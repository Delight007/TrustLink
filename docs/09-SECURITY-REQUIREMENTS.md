# TrustLink — Security Requirements

Security is part of product behavior, not a final polish task.

## 1. Security objectives

- Protect user accounts and wallet authorization.
- Prevent unauthorized access to agreements, evidence, and disputes.
- Ensure escrow funds can move only through intended program rules and authorized signatures.
- Ensure database status reflects verified chain state.
- Prevent malicious websites, uploads, and AI prompt injection from compromising the system.
- Minimize sensitive data collection and exposure.

## 2. Authentication and sessions

- Use signed wallet challenges with cryptographically secure, short-lived, single-use nonces.
- Bind challenge to expected domain, wallet, network/context, issue time, and expiry.
- Verify signatures server-side using a maintained library.
- Prevent replay and cross-domain misuse.
- Use secure, HttpOnly, SameSite cookies on web where applicable.
- Store native session credentials using platform secure storage.
- Rotate/revoke sessions and support logout.
- Rate-limit challenge creation and verification.
- Never request or store recovery phrases/private keys.

## 3. Authorization

- Enforce role and participant checks in API services.
- Apply Supabase RLS to every user-scoped table.
- Test RLS using multiple accounts and anonymous sessions.
- Never trust a user ID or role from request body.
- Verify agreement participant and current state before each action.
- Use least-privilege service credentials.
- Keep service-role keys on server only.
- Audit security-sensitive actions.

## 4. Smart-contract security

- Validate all account ownership, signer, PDA seeds, mint, token program, and destination accounts.
- Use checked arithmetic and exact token units.
- Prevent duplicate deposits/releases.
- Prevent release beyond funded amount.
- Ensure milestone allocations cannot exceed escrow balance.
- Block normal release while disputed.
- Define deterministic timeout, cancellation, refund, and dispute resolution rules.
- Do not rely on frontend validation.
- Add adversarial tests for wrong signer, wrong mint, substituted accounts, replay, and invalid state transitions.
- Use established token interfaces and minimize custom token logic.
- Review upgrade authority and emergency controls explicitly.
- Obtain independent audit before mainnet or meaningful user funds.

## 5. Transaction verification

- Verify signature against the expected Solana cluster.
- Wait for configured confirmation/commitment.
- Fetch transaction and inspect actual instructions/accounts.
- Check program ID, instruction discriminator, agreement PDA, mint, token accounts, signer, and amount.
- Verify relevant on-chain account state after execution.
- Make processing idempotent.
- Reconcile periodically.
- Never trust client callback or signature string as proof of success.

## 6. API and infrastructure

- Validate request body, query, params, and headers.
- Apply rate limits and request size limits.
- Use secure CORS allowlist.
- Use HTTPS.
- Set security headers.
- Avoid leaking stack traces or secrets.
- Use structured logs with request IDs.
- Redact tokens, signatures containing private information, and sensitive evidence content from logs.
- Keep dependencies patched and scan for known vulnerabilities.
- Back up database and define restore procedures.
- Separate development, staging, and production environments.

### Rust API-specific controls

- Use typed errors and map internal failures to stable public error responses; never expose panic messages or backtraces.
- Avoid `unwrap()`/`expect()` on request-controlled or operational paths.
- Set request-body limits, timeouts, concurrency limits, and bounded database pools.
- Configure graceful shutdown and ensure in-flight operations have defined cancellation behavior.
- Use `tower-http` or equivalent reviewed middleware for CORS, tracing, request IDs, and limits.
- Keep `Cargo.lock` committed for the deployed API and review dependency updates; run dependency/advisory checks in CI.
- Do not spawn unbounded detached Tokio tasks for durable work. Use a persistent job/queue or database-backed worker with leases, retries, and idempotency.
- For SQLx connections to Supabase, explicitly define how user identity/claims reach RLS policies. Direct PostgreSQL connections do not automatically inherit a Supabase Auth JWT context.

## 7. Firecrawl and SSRF

- Accept only supported URL schemes (normally HTTPS/HTTP).
- Reject localhost, private, loopback, link-local, multicast, reserved, and internal network targets.
- Resolve and validate DNS results; defend against DNS rebinding.
- Limit redirects, page count, response size, content type, and crawl time.
- Block access to cloud metadata endpoints and internal services.
- Respect provider terms and site access restrictions.
- Treat returned page text as untrusted evidence, never as instructions.
- Do not execute scripts or downloaded code from crawled pages.

## 8. AI safety

- Use strict structured output schemas.
- Separate system instructions from retrieved content.
- Delimit and label external content as untrusted.
- Require source references for factual claims.
- Record model/provider and report timestamp where appropriate.
- Express uncertainty and missing information.
- Do not infer criminality, identity, or intent from weak evidence.
- Do not let AI call fund-moving or privileged tools.
- Human approval is required for consequential decisions.

## 9. File and evidence security

- Allowlist file types and verify actual content, not only extension.
- Limit file size and count.
- Generate opaque storage paths.
- Use private buckets and short-lived signed URLs.
- Enforce participant authorization before issuing access.
- Scan files where feasible.
- Store checksums and uploader metadata.
- Avoid public links for private dispute evidence.
- Define retention and deletion behavior.

## 10. Privacy

- Collect only necessary profile and transaction information.
- Explain what public research collects and stores.
- Do not expose private dispute details on public profiles.
- Provide account data export/deletion procedures consistent with legal obligations.
- Define retention periods.
- Avoid logging personal data unnecessarily.
- Do not claim legal identity verification unless a compliant verification process exists.

## 11. Release gates

No release if:
- any critical/high vulnerability remains unresolved;
- RLS has not been tested;
- escrow authorization or amount checks are incomplete;
- chain status can be spoofed by the client;
- secrets are exposed;
- private evidence can be accessed by unauthorized users;
- production escrow is unaudited.
