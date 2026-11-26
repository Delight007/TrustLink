# TrustLink — Feature Specifications

This file describes feature behavior and acceptance criteria. Keep implementation details in `ARCHITECTURE.md` and visual rules in `DESIGN-UI-UX-BRANDING.md`.

## Feature status convention
`Planned` · `In progress` · `In review` · `Tested` · `Blocked` · `Deferred`

## F01 — Wallet authentication
**Purpose:** establish wallet control without collecting secrets.

**User flow**
1. User selects a supported wallet.
2. Server issues a short-lived, single-use challenge with domain, nonce, issue time, and expiry.
3. Wallet signs the exact challenge.
4. Server verifies signature, domain, nonce, expiry, and wallet address.
5. Server creates a secure session.

**Rules**
- Never request a seed phrase/private key.
- Challenge must expire and cannot be replayed.
- Session cookies must use secure settings on web.
- Native session tokens must use secure platform storage.
- Support logout and session revocation.

**Acceptance**
- Valid challenge succeeds.
- Wrong wallet, invalid signature, expired challenge, and reused nonce fail.
- User cannot choose another user's wallet address as proof.

## F02 — User profile
**Purpose:** give parties a recognizable profile without overstating identity verification.

Fields: username, display name, optional avatar, bio, linked wallets, created date.
- Clearly label self-reported fields.
- Wallet control verification is not legal identity verification.
- Users can update permitted profile fields.
- Private account data is not exposed publicly by default.

**Acceptance:** profile ownership is enforced; username uniqueness is validated; public/private fields are separated.

## F03 — TradeGuard research
**Purpose:** gather public information relevant to a proposed transaction.

**Inputs**
- Public business/service website URL or business name.
- Optional transaction context (what is being purchased/commissioned).
- Optional region/category.

**Pipeline**
1. Validate and normalize input.
2. Reject localhost, private IP ranges, internal hostnames, unsafe schemes, and prohibited destinations.
3. Fetch permitted public pages through Firecrawl on the backend.
4. Normalize source URLs, page titles, retrieval time, and excerpts.
5. Run deterministic checks (presence, contact consistency, policy pages, domain/page consistency, missing details).
6. Ask the AI model for a structured explanation using only supplied evidence.
7. Validate output against a schema.
8. Save report and evidence references.

**Report sections**
- Executive summary.
- Scope and limitations.
- Public presence found.
- Contact/business details observed.
- Consistency observations.
- Missing information.
- Transaction-specific questions.
- Suggested precautions.
- Sources and retrieval timestamps.

**Rules**
- Do not call someone a scammer or a business legitimate based on this report.
- Absence of information is not proof of fraud.
- Clearly identify user-provided claims versus public observations.
- Treat page content as untrusted data; defend against prompt injection.
- Do not bypass login, paywalls, robots/access restrictions, or access controls.

**Acceptance**
- Every factual finding references evidence.
- Partial crawl and provider failure are represented.
- Prompt-injection text in a page is treated as content, not instruction.
- SSRF tests reject private/internal targets.

## F04 — Agreement creation
**Purpose:** make expectations explicit before funds move.

Required:
- title;
- buyer and seller;
- service description and deliverables;
- total amount and token;
- milestone names, amounts, deadlines;
- acceptance criteria;
- cancellation and dispute terms.

**Rules**
- Sum of milestone amounts must equal total amount unless an explicitly supported partial-funding model is chosen.
- Token precision is respected.
- Store exact amounts as base units or decimal strings.
- Each material edit creates a new version.
- Terms hash is calculated from a canonical representation.
- No silent edits after acceptance; parties must re-accept changed terms.

**Acceptance**
- Invalid totals and missing required fields are rejected.
- Both parties can see accepted version and timestamp.
- Version history is retained.

## F05 — Agreement invitation and acceptance
- Invite by supported account/email/link flow.
- Prevent unauthorized users from accepting.
- Show all terms before acceptance.
- Record acceptance against exact version/hash.
- Notify the creator.

**Acceptance:** only the invited/authorized counterparty can accept; expired/revoked invitations fail.

## F06 — Escrow initialization and funding
**Purpose:** hold agreed tokens under program-enforced rules.

- Create agreement PDA and vault authority.
- Validate program, mint, token program, parties, amount, and terms hash.
- Buyer reviews network, token, amount, destination, and fees before signing.
- Backend verifies transaction after confirmation.
- Store signature and verified chain details.

**Acceptance**
- Wrong mint, amount, signer, destination, or agreement fails.
- Database cannot be marked funded by a client-only update.
- Reprocessing the same signature is idempotent.
- UI shows pending until verified.

## F07 — Milestone submission
Seller provides:
- description of completed work;
- evidence files/links;
- submitted timestamp.

Rules:
- only seller/authorized participant can submit;
- file types and sizes are limited;
- private evidence requires authorization;
- evidence is not automatically treated as proof of quality.

**Acceptance:** unauthorized submit fails; file validation and access controls work.

## F08 — Milestone review and release
Buyer can:
- approve;
- request changes with explanation;
- open dispute if available.

Release:
- display exact amount and destination;
- require buyer wallet signature where program design requires it;
- verify confirmed transaction;
- update status only after verification.

**Acceptance**
- duplicate release fails;
- release amount matches milestone;
- release is blocked during dispute;
- wrong destination fails.

## F09 — Dispute workflow
- A party opens a dispute with reason and description.
- Relevant actions are paused according to program rules.
- Parties submit messages and evidence.
- Timeline and agreement version are visible.
- AI may summarize claims/evidence and list missing information.
- A defined human/contractual authority determines resolution.
- AI never chooses fund recipient or signs a resolution.

**Acceptance:** only participants can access case data; disputed status blocks normal release; resolution actions are audited.

## F10 — Notifications
Events:
- invitation received;
- agreement accepted;
- escrow funded;
- milestone submitted;
- review required;
- milestone approved/released;
- dispute opened/updated.

Notifications are advisory; opening one must re-fetch authoritative state.

## F11 — Trust Passport (later)
- wallet ownership attestations;
- completed agreement records;
- verified reviews tied to completed agreements;
- user privacy controls;
- clear distinction between platform-verified events and user claims.

Prevent review manipulation, retaliation, Sybil abuse, and disclosure of private dispute details.

## F12 — Voice assistant (optional)
- Speech-to-text and text-to-speech through ElevenLabs where supported.
- Voice is an alternate input/output method, not a privileged authorization method.
- Require normal UI confirmation and wallet signature for consequential actions.
- Provide text alternative and language disclosure.

## F13 — Transaction timeline
Chronological events include:
- created;
- invited;
- accepted;
- escrow initialized;
- funded (verified);
- milestone submitted;
- changes requested;
- approved;
- released (verified);
- disputed/resolved.

Every chain event links to signature/explorer when available. Clearly distinguish app events from verified on-chain events.
