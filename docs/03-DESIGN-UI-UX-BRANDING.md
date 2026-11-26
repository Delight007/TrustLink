# TrustLink — Brand, UI/UX and Design System

**Design priority:** This document is the visual and interaction source of truth. Build a distinctive, calm, credible financial-workflow product—not a generic crypto dashboard.

## 1. Brand strategy

### Brand idea
TrustLink connects people, agreements, evidence, and payments. The brand should feel like a dependable bridge between two parties.

### Positioning
A transaction-protection workspace for people doing business with parties they may not know yet.

### Tagline
**Know who you deal with. Agree with confidence. Transact securely.**

### Personality
- Confident, not loud
- Clear, not overly technical
- Modern, not futuristic for its own sake
- Protective, not fear-driven
- Professional, not corporate-cold
- Transparent, not absolute or overpromising

### Brand voice
Use short, direct, human language. Explain blockchain actions in plain terms.
Prefer: “Your payment is held in the escrow vault until the agreed milestone is approved.”
Avoid: “Trustless, immutable, revolutionary DeFi-powered synergy.”

Never use fear-based copy such as “This person is probably a scammer” based on weak evidence.

## 2. Visual direction

Use a **premium editorial-fintech** visual language:
- Warm near-white or very light neutral canvas.
- Deep midnight/navy for structure and trust.
- A clear teal/emerald accent for confirmed/successful states.
- Muted amber for attention and unresolved checks.
- Restrained red only for destructive or genuinely high-risk states.
- Thin neutral borders, subtle elevation, generous spacing.
- Strong typography hierarchy and carefully aligned data.
- Simple line icons; avoid excessive gradients, glassmorphism, neon, and crypto clichés.

The product should look credible to a freelancer, a small business owner, and a client—not only a crypto-native user.

## 3. Starter design tokens

These are proposed starting values. Review them in the first design prototype and adjust as a coherent system, not screen by screen.

### Color
| Token | Value | Use |
|---|---|---|
| `brand-950` | `#102A2A` | Primary dark brand |
| `brand-800` | `#174746` | Dark surfaces, emphasis |
| `brand-700` | `#1F6660` | Primary interactive accent |
| `brand-600` | `#278477` | Primary buttons/links |
| `brand-100` | `#E4F2EF` | Soft brand backgrounds |
| `canvas` | `#F7F8F6` | App background |
| `surface` | `#FFFFFF` | Cards and panels |
| `surface-muted` | `#F0F3F1` | Secondary surface |
| `text-primary` | `#172321` | Main text |
| `text-secondary` | `#63716D` | Supporting text |
| `border` | `#E1E8E4` | Dividers and outlines |
| `success` | `#237A55` | Confirmed/success |
| `success-bg` | `#E8F5ED` | Success surface |
| `warning` | `#9A6716` | Needs attention |
| `warning-bg` | `#FFF4DD` | Warning surface |
| `danger` | `#B54747` | Destructive/high concern |
| `danger-bg` | `#FCECEC` | Danger surface |
| `info` | `#356A9A` | Informational |
| `info-bg` | `#EAF2FA` | Informational surface |

Do not communicate status using color alone. Pair color with text and/or an icon.

### Typography
Recommended: **Inter** or **Manrope** for interface typography. Use one family consistently unless a strong brand reason supports a display face.
- Display: 32–40 px web, responsive down to 28 px
- Page title: 26–32 px
- Section title: 18–22 px
- Card title: 15–17 px
- Body: 14–16 px
- Supporting/meta: 12–13 px
- Button: 14–15 px, medium/semibold

Use readable line height (roughly 1.4–1.6 for body). Avoid tiny metadata, especially for amounts, risk explanations, and transaction details.

### Spacing and shape
Use a 4 px base spacing scale:
`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.
- Card radius: 12–16 px
- Input/button radius: 10–12 px
- Pill radius: fully rounded only for compact status tags
- Standard border: 1 px
- Shadows: subtle and rare; rely primarily on spacing and borders

### Layout
- Desktop content max width: approximately 1440 px.
- Desktop sidebar: approximately 248 px, collapsible.
- Main content padding: 28–36 px.
- Tablet: compact sidebar or navigation rail.
- Mobile: bottom navigation for primary destinations; stack content vertically.
- Keep forms in a readable column; avoid full-width form fields on very wide screens.

## 4. Logo and visual identity

Create a simple abstract mark representing two linked paths or two parties connected by a secure bridge.
- Avoid literal padlock-only logos and generic chain-link clip art.
- Wordmark: `TrustLink`, with consistent capitalization.
- Icon must remain recognizable at 24 px and in monochrome.
- Prepare light-background, dark-background, and icon-only variants.
- Do not use partner logos as part of the TrustLink logo.

## 5. Information architecture and navigation

### Desktop
Sidebar:
- Overview
- TradeGuard
- Agreements
- Escrow activity
- Disputes
- Trust profile
- Settings

Top bar:
- Page context/breadcrumb
- Search (optional for MVP)
- Network indicator (Devnet during demo)
- Notifications
- Profile menu

### Mobile
Bottom tabs:
- Home
- Research
- Agreements
- Activity
- Profile

Put secondary tasks inside contextual screens or menus. Do not cram the desktop sidebar into a narrow mobile viewport.

## 6. Key screen specifications

### Landing page
Purpose: explain the product and establish credibility.
Sections:
1. Hero with clear value proposition and primary CTA.
2. How it works: Research → Agree → Fund → Complete.
3. TradeGuard preview with sample evidence categories.
4. Escrow workflow illustration.
5. Security and transparency explanation.
6. FAQ and footer with legal links.

Avoid fake customer counts, fake testimonials, fabricated partner endorsements, or unsupported security claims.

### Authentication
- Explain wallet connection in ordinary language.
- Show supported network and wallet choices.
- Explain that TrustLink will never ask for a recovery phrase.
- Display a clear signing message before signature.
- Provide error, retry, and unsupported-wallet states.

### Dashboard
- Greeting and one clear next action.
- Quick actions: Check a business, Create agreement, View active work.
- Summary cards: active agreements, action required, escrow status.
- Recent activity timeline.
- Empty state that guides a new user to their first task.
Do not make the dashboard a wall of numbers.

### TradeGuard research form
- URL or business name input.
- Optional transaction context.
- Explain what public sources may be checked.
- Show privacy and limitations.
- Research progress with stages; allow safe navigation away and return.
- Prevent arbitrary internal/private network URLs on the backend.

### TradeGuard report
Recommended order:
1. Subject and report timestamp.
2. Plain-language summary and scope limitations.
3. “What we found” evidence cards.
4. Business presence and consistency observations.
5. Contact and public footprint observations.
6. Transaction-specific concerns/questions.
7. Recommended checks before proceeding.
8. Source list with URL, source type, retrieval time, and excerpt.
9. Clear distinction between observed evidence and AI interpretation.

Do not use one giant red/green trust score. If a summary indicator is used, call it a **Transaction Readiness / Protection Checklist**, explain the inputs, and show unknowns. Never imply a guarantee.

### Agreement creation
Use a stepper:
1. Parties
2. Scope and deliverables
3. Payment and token
4. Milestones and deadlines
5. Review and confirm

Show a live summary panel on desktop. On mobile, use a compact sticky summary or review step. Make milestone amounts add up to the total. Clearly explain cancellation, approval, and dispute rules before acceptance.

### Agreement detail
- Agreement title, parties, state, amount, network.
- Scope and accepted version.
- Milestone timeline.
- Activity/audit history.
- Evidence and files.
- Clear next action for the current user.
- Version history and acceptance timestamps.

### Escrow screen
Show:
- network and token;
- amount in token units and human-readable display;
- buyer/seller;
- vault/program destination details in an expandable technical section;
- current on-chain status;
- transaction signature and explorer link;
- explicit confirmation before wallet signing;
- clear pending/confirmed/failed states.

Never show “Funded” before verified confirmation.

### Milestone screen
- Deliverable and acceptance criteria.
- Deadline and amount.
- Submission details and evidence.
- Approve, request changes, or raise dispute actions as appropriate.
- Confirm the exact amount being released before wallet signing.

### Dispute screen
- Neutral language.
- Agreement terms, timeline, claims, and evidence in separate sections.
- AI-generated summary clearly labelled as AI assistance.
- Human decision and on-chain action shown separately.
- Never frame AI output as a verdict.

## 7. Components

Build a consistent component library:
- `AppShell`, `Sidebar`, `MobileTabBar`, `TopBar`
- `Button`, `IconButton`, `TextField`, `TextArea`, `Select`, `DateField`
- `Card`, `SectionHeader`, `EmptyState`, `Skeleton`
- `StatusBadge`, `NetworkBadge`, `AmountDisplay`
- `EvidenceCard`, `SourceLink`, `FindingRow`
- `AgreementCard`, `MilestoneTimeline`, `ActivityItem`
- `WalletConnectButton`, `TransactionStatus`
- `ConfirmActionDialog`, `Toast`, `Alert`
- `RiskFinding` with severity + explanation + source

Components must support loading, disabled, error, and accessibility states where relevant.

## 8. Interaction principles

- One visually dominant primary action per screen.
- Destructive actions require confirmation and clear consequences.
- Wallet signing is always user-initiated.
- Use optimistic updates only for reversible UI state; never optimistically claim chain confirmation.
- Provide inline validation near the field.
- Preserve form data after recoverable errors.
- Explain why a field is required.
- Use skeletons for loading data, not spinners everywhere.
- Provide meaningful empty states.
- Use confirmation for fund/release/cancel actions.
- Display transaction progress and explorer link after submission.

## 9. Responsive and accessibility requirements

- Web: keyboard navigation, visible focus, semantic headings, labelled controls.
- Native: screen-reader labels, touch targets around 44–48 px, safe-area support.
- Contrast: target WCAG AA for normal text.
- Do not encode meaning by color alone.
- Respect reduced-motion preferences where possible.
- Support text scaling on mobile.
- Test narrow mobile widths and long names/amounts.
- Tables should become cards or horizontally scrollable regions on mobile.

## 10. Motion

Use restrained motion:
- 120–200 ms for small transitions.
- Progress animation for research and transactions.
- Subtle screen transitions.
- No decorative motion that delays a critical action.
- Respect reduced-motion settings.

## 11. Design acceptance checklist

- [ ] Brand mark and wordmark variants exist.
- [ ] Tokens are centralized and not duplicated as arbitrary hex values.
- [ ] Desktop and mobile navigation are intentionally designed.
- [ ] Main screens have loading, empty, error, and success states.
- [ ] Transaction and risk states have text labels, not color only.
- [ ] Forms are usable on small screens.
- [ ] Keyboard and screen-reader basics are checked.
- [ ] No fabricated trust claims or fake social proof.
- [ ] Visual consistency is reviewed before feature implementation expands.
