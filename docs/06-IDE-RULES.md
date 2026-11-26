# TrustLink — IDE and AI Coding Rules

These rules are mandatory for any AI coding assistant or IDE agent working in this repository.

## 1. Developer authority

The developer owns the codebase and makes final decisions. The assistant may recommend, implement approved changes, review, and test. It must not assume approval.

## 2. Approval-gated workflow

For every task, follow this exact sequence:

### Stage A — Understand
- Read relevant docs and existing code.
- Identify current branch and working-tree changes where tools permit.
- Do not overwrite unrelated user changes.
- Summarize the requested outcome and acceptance criteria.

### Stage B — Plan
- List files expected to change.
- Explain implementation approach and dependencies.
- Identify security, data migration, platform, and compatibility risks.
- For architectural, database, auth, wallet, or smart-contract changes, ask for explicit plan approval before implementation.

### Stage C — Implement
- Implement only the approved scope.
- Prefer small, coherent changes.
- Do not silently add features, dependencies, refactors, or schema changes.
- Do not modify generated files manually unless the task requires it.

### Stage D — Code review handoff
Before tests, provide:
- files changed;
- summary of behavior;
- important code decisions;
- possible regressions;
- security/privacy implications;
- platform differences;
- commands run during implementation;
- known limitations.

Then STOP. Ask the developer to review and explicitly approve the code.

### Stage E — Test after approval
Only after explicit code-review approval:
- run relevant unit/integration tests;
- run TypeScript checks for frontend/shared packages;
- run `cargo fmt --check`, `cargo clippy`, and relevant `cargo test` for the Rust API after approval;
- run lint and formatting checks;
- run Expo app, Rust API (`cargo check`/`cargo build`), and Anchor program build checks as relevant;
- report exact command and outcome;
- do not hide failing tests or weaken tests just to get green output.

### Stage F — Test handoff and next-task gate
- Update QA and planning documents.
- Report failures and remaining risks.
- Ask the developer to approve the test result.
- STOP. Do not start another task until the developer approves and asks to continue.

## 3. What counts as approval

Approval must be an explicit message from the developer, such as:
- “I approve the code review; run the tests.”
- “Approved. Continue to testing.”
- “Tests approved. Move to the next task.”

Not approval:
- silence;
- “okay” when the meaning is unclear;
- a successful generation response;
- a passing test;
- the assistant's own statement that code is ready.

If approval is ambiguous, ask one short clarification.

## 4. Coding standards

- TypeScript strict mode for the Expo frontend and shared TypeScript packages.
- Rust stable for the Axum API and Anchor program; keep the API crate separate from the Anchor program crate/workspace.
- Avoid `any`, unsafe casts, and ignored compiler errors in TypeScript. In Rust, prefer safe, idiomatic code, typed errors, and explicit state; avoid `unwrap()`/`expect()` on runtime or user-controlled paths.
- Keep UI, business logic, data access, and integrations separated.
- Use shared types and schemas where appropriate.
- Validate all external input.
- Return consistent, documented API error shapes from Axum.
- Handle loading, empty, error, retry, and success states.
- Use accessible labels and focus behavior.
- Keep money in integer base units or exact decimal strings.
- Use explicit enums/state machines for critical workflows.
- Use idempotency for payment/escrow processing.
- Add tests alongside business logic.
- Avoid dead code, unused dependencies, and unexplained TODOs.

## 5. Security rules

- Never request, log, or store seed phrases/private keys.
- Never expose Supabase service-role keys or provider secrets to frontend.
- Never trust client-supplied user IDs, roles, amounts, statuses, or transaction claims.
- Enforce authorization server-side and with RLS.
- Treat uploads, URLs, web pages, and AI output as untrusted.
- Do not let AI invoke privileged escrow actions.
- Never update escrow status without chain verification.
- Do not disable security checks to make a demo work.
- Do not use real user funds for tests.

## 6. Dependency rules

Before adding a dependency, state:
- why it is needed;
- whether the framework/SDK version is compatible;
- maintenance/community status;
- license where relevant;
- native/web support;
- bundle size or runtime implications;
- alternatives considered.

Do not upgrade core dependencies casually during feature work.

## 7. Git rules

- Do not force-push, reset, rebase, or delete branches without explicit approval.
- Do not commit `.env`, credentials, wallet files, generated secrets, or private evidence.
- Keep commits focused and descriptive.
- Do not overwrite uncommitted developer work.
- Ask before running destructive database migrations or commands.

## 8. Documentation synchronization

When relevant, update:
- `ROADMAP-AND-DELIVERABLES.md` for milestone status;
- `QA-TESTING.md` for test evidence;
- `PROJECT-PLANNING.md` for task state and blockers;
- `ARCHITECTURE.md` and decision records for architectural changes;
- `README.md` for setup or workflow changes.

## 9. Required response format for each task

```text
Task:
Acceptance criteria:
Plan:
Files expected to change:
Risks/dependencies:

[Implementation]

Code review:
- Files changed:
- Behavior:
- Security:
- Known limitations:
- Commands run:

Waiting for explicit code-review approval.

[After approval only]

Tests:
- Command:
- Result:
- Failures:

Documentation updated:
Waiting for test approval before the next task.
```
