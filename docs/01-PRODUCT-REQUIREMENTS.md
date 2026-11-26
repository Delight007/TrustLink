# TrustLink — Product Requirements Document (PRD)

**Status:** Draft baseline for hackathon MVP  
**Product:** TrustLink  
**Primary module:** TradeGuard AI  
**Initial users:** Freelancers, independent professionals, and clients commissioning digital services

## 1. Vision

Make unfamiliar transactions easier to assess, agree, manage, and complete with clear evidence and programmable payment protection.

## 2. Problem

When clients and service providers work together for the first time, they may lack:
- reliable context about the other party;
- a clear written scope, deadline, and acceptance process;
- a neutral way to hold and release payment;
- a shared record of milestones and evidence;
- a structured way to handle disagreement.

People currently combine search engines, chat apps, document tools, payment services, spreadsheets, and sometimes escrow services. The resulting workflow is fragmented and difficult to audit.

## 3. Product goals

### MVP goals
1. Let a user research a business or public-facing service provider using public sources.
2. Present a transparent TradeGuard report with source links, retrieval time, evidence categories, limitations, and cautious findings.
3. Let a client create a structured agreement with parties, scope, amount, currency/token, milestones, deadlines, and acceptance conditions.
4. Let the other party review and accept the agreement.
5. Create a corresponding on-chain agreement/escrow record on Solana devnet.
6. Let the buyer fund escrow and let the application verify the transaction before showing it as funded.
7. Support milestone submission, evidence attachment, buyer approval, and on-chain release.
8. Show a clear transaction timeline and current next action.

### Non-goals for the hackathon MVP
- Guaranteeing that a counterparty is honest or that work will be completed.
- Global fiat collection, conversion, or payout coverage.
- Full KYC/AML or legal identity verification.
- Autonomous AI dispute adjudication.
- AI-controlled fund release, refunds, or escrow freezing.
- Full physical-shipping integrations.
- A production-grade reputation marketplace.
- Every wallet, chain, token standard, and jurisdiction.
- A complete legal contract-generation service.

## 4. Personas and jobs to be done

### Client / buyer
“I need to commission work from someone I do not know, understand the risks and terms, and make payment without losing control of the agreed process.”

### Freelancer / seller
“I need clear requirements, confidence that funds are committed, and a fair process for submitting work and receiving payment.”

### Platform operator / reviewer
“I need to investigate reports and operational issues without having unrestricted ability to move user funds.”

## 5. Core user journeys

### Journey A — Research a counterparty
1. User enters a public website URL or business name and optional context.
2. Backend validates the request and queues research.
3. Firecrawl retrieves permitted public pages.
4. TradeGuard extracts structured observations and source references.
5. Rules and AI analysis identify strengths, gaps, inconsistencies, and transaction-specific questions.
6. User views report, evidence, retrieval time, limitations, and recommended precautions.

**Success:** user can inspect each important finding and its source. The report does not present an unsupported “scammer/legitimate” verdict.

### Journey B — Create and accept an agreement
1. Client creates agreement with title, description, deliverables, amount, token, milestones, deadlines, and approval conditions.
2. System validates totals and required fields.
3. Client invites the counterparty using a shareable invitation/link or supported account flow.
4. Seller reviews and accepts the exact agreement version.
5. Agreement terms are hashed or otherwise immutably referenced on-chain according to the contract design.

**Success:** both parties can see the same accepted version and the changes are auditable.

### Journey C — Fund escrow
1. Buyer connects a supported wallet.
2. App displays network, token, amount, fees, recipient/program, and transaction purpose.
3. Backend or client prepares a transaction using trusted program/account derivation.
4. Buyer signs in their wallet.
5. Backend/indexer verifies the confirmed transaction against expected accounts, mint, amount, signer, and agreement.
6. Application status changes only after verification.

**Success:** UI and database never mark escrow funded based only on a client assertion or unverified signature.

### Journey D — Complete a milestone
1. Seller submits description and evidence.
2. Buyer is notified and reviews submission against the agreement.
3. Buyer approves or requests changes with a reason.
4. Approved milestone release is signed by the authorized wallet and executed by the program.
5. Backend verifies confirmation and updates the timeline.

**Success:** no duplicate release; disputes block release according to contract rules.

### Journey E — Prepare a dispute
1. A party opens a dispute and selects a reason.
2. Parties submit evidence and messages.
3. AI summarizes the timeline, agreement clauses, claims, and evidence.
4. AI identifies missing information and suggests questions or possible paths.
5. Authorized human/contractual process determines the outcome.
6. Any fund movement follows explicit on-chain authority and program rules, not AI output.

## 6. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| PR-01 | Wallet-based authentication with signed challenge and server verification | Must |
| PR-02 | User profile and linked wallet record | Must |
| PR-03 | Public website/business research request | Must |
| PR-04 | Evidence-backed TradeGuard report | Must |
| PR-05 | Agreement creation and validation | Must |
| PR-06 | Agreement invitation and acceptance | Must |
| PR-07 | On-chain escrow initialization | Must |
| PR-08 | Escrow funding and independent transaction verification | Must |
| PR-09 | Milestone submission with evidence | Must |
| PR-10 | Milestone approval and on-chain release | Must |
| PR-11 | Transaction timeline and status dashboard | Must |
| PR-12 | Notifications for invitations and required actions | Should |
| PR-13 | Basic dispute opening and evidence collection | Should |
| PR-14 | AI dispute summary | Could |
| PR-15 | ElevenLabs voice assistant | Could |
| PR-16 | Trust Passport / verified transaction history | Could |
| PR-17 | Physical delivery tracking | Later |

## 7. Non-functional requirements

- Security: authorization on every protected API action; RLS; secure wallet challenge; secret management.
- Reliability: idempotent transaction processing and periodic chain/database reconciliation.
- Performance: show progress for long-running research; paginate histories; avoid blocking UI on research completion.
- Accessibility: semantic labels, keyboard navigation on web, readable contrast, touch targets, screen-reader support.
- Responsive UX: web layouts adapt to desktop/tablet/mobile; native layouts follow mobile conventions.
- Observability: structured logs, request IDs, error monitoring, and audit events without logging secrets.
- Privacy: collect minimum necessary data; private evidence visible only to authorized participants.
- Portability: shared frontend logic with platform-specific wallet, file, notification, and audio adapters.

## 8. Trust and risk language

Never:
- label a person a scammer based only on public web content;
- claim that a business is verified when only a website was found;
- describe a score as a guarantee;
- conflate missing information with proof of wrongdoing;
- treat reviews or social posts as independently verified facts.

Use language such as:
- “Public information found”
- “Could not independently verify”
- “Potential inconsistency”
- “This may warrant additional checks”
- “Assessment is limited to the sources retrieved at [time]”

## 9. MVP success measures

- A user can complete the end-to-end research → agreement → acceptance → funding → milestone release demo.
- Every TradeGuard finding has a source or is explicitly labelled as an AI interpretation.
- Every funded/released status is supported by verified chain data.
- No unauthorized user can read another agreement's private evidence or perform protected actions.
- Critical escrow and authorization tests pass.
- Core screens work on web and at least one Android test device/emulator.

## 10. Open decisions to resolve before production

- Which exact token/mint is used on devnet?
- What are the escrow timeout and cancellation rules?
- Who can resolve disputes and under what transparent authority?
- What wallet adapters are supported on web and native?
- Which countries, currencies, and languages are explicitly supported?
- What legal terms, privacy policy, data-retention, and jurisdictional requirements apply?
