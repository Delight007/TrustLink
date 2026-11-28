# TrustLink — Project Planning and Project Manager

This file is the working project-control document. Update it after each approved task.

## 1. Project objective

Deliver a reliable hackathon MVP demonstrating the full TrustLink value chain:
**TradeGuard research → clear agreement → acceptance → real devnet escrow → milestone submission → verified release.**

## 2. Planning rules

- Plan in small, testable tasks.
- Identify dependencies before implementation.
- Keep only one active implementation task unless parallel work is explicitly approved.
- Do not start a dependent task while its prerequisite is blocked.
- Each task needs acceptance criteria and a test plan.
- Code review approval comes before testing.
- Test approval comes before the next task.
- Update roadmap, QA register, and this plan after each completed task.
- Record scope changes and why they were made.

## 3. Task board

Allowed states: `Backlog`, `Ready`, `In progress`, `Code review`, `Awaiting approval`, `Testing`, `Blocked`, `Done`, `Deferred`.

| ID | Task | Priority | Depends on | Status | Acceptance criteria |
|---|---|---|---|---|---|
| TL-001 | Confirm MVP scope and open decisions | P0 | None | Backlog | PRD reviewed and open decisions recorded |
| TL-002 | Create monorepo and workspace config | P0 | TL-001 | Done | Fresh install and workspace commands succeed |
| TL-003 | Bootstrap Expo web/native app | P0 | TL-002 | Done | App runs on web and native target |
| TL-004 | Bootstrap Rust/Axum API service | P0 | TL-002 | Done | Axum health endpoint, typed errors, config validation, and SQLx connectivity work |
| TL-005 | Configure Supabase and migrations | P0 | TL-002 | In progress | Local/dev project schema applies |
| TL-006 | Create design tokens and app shell | P0 | TL-003 | Backlog | Responsive shell matches design doc |
| TL-007 | Implement wallet challenge auth | P0 | TL-004, TL-005 | Done | Challenge and signature tests pass |
| TL-008 | Implement TradeGuard research | P0 | TL-004, TL-005 | Backlog | Evidence-backed report works |
| TL-009 | Implement agreement schema and UI | P0 | TL-005, TL-006 | Done | Agreement validation/versioning works |
| TL-010 | Implement Anchor escrow program | P0 | TL-001 | Testing | Contract tests pass on local validator |
| TL-011 | Deploy/test escrow on devnet | P0 | TL-010 | Backlog | Devnet transactions verified |
| TL-012 | Connect escrow to app and verifier | P0 | TL-007, TL-009, TL-011 | Backlog | Funding status verified from chain |
| TL-013 | Implement milestone submission/release | P0 | TL-012 | Backlog | Full milestone flow passes |
| TL-014 | End-to-end demo and hardening | P0 | TL-008, TL-013 | Backlog | Demo path and release gates pass |

## 4. Weekly/daily planning template

```text
Planning date:
Target milestone:
Available build time:

Top outcome for this session:
1.
2.
3.

Tasks:
- Task ID:
- Scope:
- Dependencies:
- Acceptance criteria:
- Test plan:
- Risk:

Blocked by:
Decisions needed:
Not doing today:
End-of-session result:
Next approved task:
```

## 5. Daily hackathon plan

### Day 1 — Foundation and TradeGuard
- pnpm frontend workspace, Expo app, and Rust/Axum API bootstrap.
- Supabase connection and schema.
- Design tokens and responsive shell.
- Wallet auth baseline if time permits.
- Firecrawl research and report pipeline.

### Day 2 — Agreements and escrow
- Agreement creation/versioning/acceptance.
- Anchor escrow program and tests.
- Devnet deployment.
- Frontend wallet signing and backend verification.

### Day 3 — Milestones and demo
- Milestone submission and approval/release.
- Transaction timeline.
- End-to-end QA and security checks.
- Deploy, README, demo script, presentation.
- Cut optional features rather than compromising escrow correctness.

## 6. Blocker log

| Date | Blocker | Impact | Owner | Resolution / next action | Status |
|---|---|---|---|---|---|
| 2026-11-27 | `anchor build` panics in cargo-build-sbf 4.0.0 (`toolchain.rs:357` unwrap) | `anchor build` unusable; `cargo build-sbf` + `anchor idl build` work | Developer | anchor-cli 1.1.2 hardcodes `--tools-version v1.52`; provisioning v1.52 platform-tools (~519 MB) or upgrading anchor-cli | In progress |
| 2026-11-27 | WSL pnpm was Windows interop binary | `pnpm install` failed on UNC store/symlinks | Developer | Resolved: corepack native Linux pnpm 12.21.0 | Done |

## 7. Decision log

| Date | Decision needed | Options | Decision | Reason | Owner |
|---|---|---|---|---|---|
| | | | | | |

## 8. Change control

When scope changes:
1. Describe the requested change.
2. Identify effect on timeline, architecture, security, and existing tests.
3. Decide whether it is P0/P1/P2/later.
4. Update PRD, feature spec, roadmap, and architecture if needed.
5. Obtain developer approval before implementation.

## 9. Session closeout

At the end of every development session, record:
- completed tasks;
- code-review status;
- test status;
- files changed;
- open defects;
- blockers;
- decisions;
- exact next task;
- whether the developer approved proceeding.
