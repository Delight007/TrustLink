# TrustLink Documentation Pack

This folder contains the product and engineering source-of-truth documents for TrustLink. The current backend decision is Rust + Axum + Tokio + SQLx; Node.js is used for Expo frontend tooling only. The Anchor escrow program remains a separate Rust on-chain component.

Start with:
1. `00-MASTER-BUILD-PROMPT.md`
2. `01-PRODUCT-REQUIREMENTS.md`
3. `02-ARCHITECTURE.md`
4. `03-DESIGN-UI-UX-BRANDING.md`
5. `04-ROADMAP-AND-DELIVERABLES.md`
6. `05-FEATURE-SPECIFICATIONS.md`
7. `06-IDE-RULES.md`
8. `07-QA-AND-TESTING.md`
9. `08-README.md`
10. `09-SECURITY-REQUIREMENTS.md`
11. `10-PROJECT-PLANNING.md`
12. `11-CYBERSECURITY-CHECKLIST.md`
13. `12-DECISIONS-LOG.md`

Copy this folder into your repository as `docs/` (or keep `README.md` at the repository root and place the remaining files in `docs/`). Update statuses and decisions as implementation proceeds. These are initial project baselines; verify SDK compatibility, partner integrations, token configuration, and legal/security requirements before production.
