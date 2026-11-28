# TrustLink Public Website --- Design & Implementation Specification

**Document type:** Product design and frontend implementation brief\
**Audience:** Devin AI / frontend implementation agent\
**Project:** TrustLink\
**Target:** Existing Expo + React Native + React Native Web application\
**Status:** Approved visual direction; implementation requires
repository inspection and user approval before code changes

------------------------------------------------------------------------

## 1. Purpose

Build a polished public-facing website that introduces TrustLink to
first-time visitors before asking them to connect a wallet.

The current first screen should not be the wallet login form. A visitor
should first understand:

-   What TrustLink is.
-   What problem it solves.
-   How TradeGuard AI helps users research a counterparty.
-   How agreements make expectations clear.
-   How milestone-based escrow protects payments.
-   What the transaction journey looks like.
-   Why they should use TrustLink.

The public homepage is separate from the authenticated application. The
public site explains and markets the product; the authenticated app is
where users manage agreements, escrow, activity, disputes, profiles and
settings.

### Primary conversion journey

1.  Visitor opens the TrustLink website.
2.  Visitor reads the hero and explores product capabilities.
3.  Visitor understands the Research → Agree → Escrow → Complete
    process.
4.  Visitor selects **Get started** or **Launch app**.
5.  Visitor is sent to the existing wallet connection/login route.
6.  After successful authentication, the existing app flow takes over.

Do not redesign or replace the approved login screen as part of this
task.

------------------------------------------------------------------------

## 2. Product positioning and messaging

### Product definition

TrustLink is a trust and transaction-protection platform that helps
people transact more confidently with counterparties they may not know.
It combines counterparty research, clear digital agreements,
milestone-based escrow and transaction records.

### Core message

**Make every deal a deal you can trust.**

Supporting copy:

> Research counterparties, agree on clear terms, and protect payments
> with milestone-based escrow --- all in one place.

Alternative short description:

> TrustLink brings counterparty research, clear agreements and protected
> payments together in one transaction workflow.

### Messaging principles

-   Be clear before being clever.
-   Explain the benefit in language non-technical users understand.
-   Do not describe TrustLink as a bank, insurance provider, legal
    authority or guaranteed fraud-prevention service.
-   Do not imply that AI can guarantee a person or business is safe.
-   Describe TradeGuard AI as providing research, signals and
    evidence-based insights, not certainty.
-   Explain that escrow actions are controlled by the agreement and the
    on-chain program's authorization rules.
-   Avoid unsupported claims such as "100% safe", "zero risk",
    "thousands of users", "98% success rate" or fabricated transaction
    volumes.
-   Do not invent testimonials, partner logos, customer counts, ratings
    or statistics.
-   Use sample data in visual mockups only when clearly marked as
    illustrative.

------------------------------------------------------------------------

## 3. Approved visual direction

The approved direction is **sleek, minimal, premium fintech**. The
earlier busier crypto-startup direction is not the target.

### Visual characteristics

-   Generous whitespace and a calm editorial layout.
-   Warm ivory/off-white page background.
-   Deep teal and dark navy for brand anchors and high-contrast areas.
-   Restrained emerald/mint accents for primary actions, progress and
    positive states.
-   Elegant display typography for the main hero headline.
-   Clean sans-serif typography for navigation, body copy and product
    UI.
-   Subtle borders, soft shadows and carefully controlled gradients.
-   One strong hero visual: a refined TrustLink shield combined with a
    realistic agreement/escrow product card.
-   Product screenshots or interface previews should be more prominent
    than decorative crypto illustrations.
-   Avoid excessive glow, neon, floating coins, random 3D objects,
    excessive gradients and crowded card grids.
-   Use consistent radii, spacing, icon weight and button styles
    throughout.

### Suggested palette

Treat these as initial design tokens; inspect the existing brand assets
and styles before creating duplicates.

  Token         Suggested value   Use
  ------------- ----------------- ---------------------------------
  `brand-950`   `#062D35`         Deep teal, footer, dark CTA
  `brand-900`   `#0A3B40`         Strong brand surfaces
  `brand-700`   `#116B67`         Primary brand actions
  `brand-600`   `#128477`         Accent and interactive states
  `mint-100`    `#E4F5F0`         Soft accent surfaces
  `mint-300`    `#A9DED0`         Progress and decorative accents
  `ink`         `#10252D`         Main text
  `muted`       `#60727A`         Supporting text
  `surface`     `#FFFFFF`         Cards and panels
  `page`        `#F8F8F4`         Main background
  `border`      `#E4EAE7`         Dividers and card borders

### Typography

-   Display font: choose a refined editorial serif if already available
    and properly licensed; otherwise use a tasteful system serif
    fallback.
-   UI/body font: use the existing app font if suitable; otherwise use a
    modern sans-serif such as Inter or Geist only after checking the
    project dependencies and font-loading approach.
-   Hero headline should be expressive but readable. Avoid excessively
    thin weights.
-   Body text should have comfortable line-height and a readable maximum
    width.
-   Do not add a font dependency without checking with the project owner
    first.

### Layout principles

-   Desktop content max width: approximately 1200--1320px.
-   Main content should align to a consistent grid.
-   Header should be compact and visually quiet.
-   Sections should have generous vertical spacing.
-   Use responsive content widths rather than fixed desktop widths.
-   Cards should be used to group related information, not to turn every
    sentence into a card.
-   Ensure the page still feels intentional at tablet and mobile sizes.

------------------------------------------------------------------------

## 4. Public website information architecture

The top navigation should contain a small number of clear destinations.
Dropdown arrows indicate that a navigation item opens a menu; they are
not decorative icons.

### Desktop navigation

Left: - TrustLink logo and wordmark.

Center: - Product ▾ - How it works - TradeGuard AI - For freelancers ▾ -
For businesses ▾ - Resources ▾

Right: - Sign in - Launch app

The header may become sticky after the visitor scrolls, but it should
remain visually light. On scroll, a subtle background and border may
appear. Do not make the header oversized.

### Navigation destinations and dropdown content

#### A. Product ▾

Purpose: introduce the main TrustLink product capabilities.

Dropdown presentation: a compact, polished mega-menu with three feature
links and a small explanatory panel. Use a two-column layout on desktop
only if it improves clarity; keep it short.

Items:

1.  **TradeGuard AI**
    -   Description: Research a counterparty and review available risk
        signals before entering a transaction.
    -   Destination: `/tradeguard-ai` (public feature page).
2.  **Agreements**
    -   Description: Set clear terms, responsibilities, amounts and
        milestones before work begins.
    -   Destination: `/agreements` (public feature page or section).
3.  **Protected payments**
    -   Description: Use milestone-based escrow to manage funds
        according to agreed transaction steps.
    -   Destination: `/escrow` (public feature page or section).
4.  Optional small link: **Explore all features**
    -   Destination: `/#product`.

Do not make these links lead into authenticated app routes unless the
user is signed in and that is the intended flow.

#### B. How it works

This is a direct link, not necessarily a dropdown.

Destination: `/how-it-works` or `/#how-it-works` if implemented as a
homepage section first.

Explain the transaction journey in four clear steps:

1.  **Research**
    -   Use TradeGuard AI to review available information about the
        counterparty.
    -   Show that results are based on available sources and may contain
        uncertainty.
2.  **Agree**
    -   Create an agreement with scope, amount, responsibilities,
        deadlines and milestones.
    -   Both parties review and accept the same terms.
3.  **Escrow**
    -   Fund the agreement according to its rules.
    -   Explain that funds are held and released through the supported
        escrow mechanism.
4.  **Complete**
    -   Submit and review milestone work.
    -   Release payment when the required conditions and authorized
        actions are satisfied.
    -   Keep a record of transaction activity.

Use a horizontal stepper on wide screens and a vertical sequence on
mobile.

#### C. TradeGuard AI

This is a direct link to `/tradeguard-ai`.

Purpose: explain the counterparty research product in more detail.

Page sections: - Hero: "Know who you're dealing with." - Short
explanation of TradeGuard AI. - What a user can search for (wallet
address, username, business or website only where supported by the
actual implementation). - How research works. - Types of signals the
system may surface, such as public presence, consistency, available
transaction history and reported risk indicators, only where actual data
sources support them. - Evidence and source transparency. - Clear
limitations: a low-risk result is not a guarantee; missing data does not
prove misconduct. - CTA: "Start with TrustLink" leading to login.

Do not invent the actual data providers, coverage, scoring algorithm or
supported search fields. Inspect the current backend/product
implementation before final copy is approved.

#### D. For freelancers ▾

Purpose: explain the freelancer use case without promising unsupported
capabilities.

Dropdown items:

1.  **Get paid with clearer terms**
    -   Explain that freelancers can agree on scope, deliverables,
        milestones and payment expectations before starting.
    -   Destination: `/for-freelancers#get-paid`.
2.  **Protect project milestones**
    -   Explain the milestone-based escrow workflow.
    -   Destination: `/for-freelancers#milestones`.
3.  **Build a transaction record**
    -   Explain that completed agreement history can support a clearer
        record of work and transactions, subject to product
        availability.
    -   Destination: `/for-freelancers#trust-record`.

The freelancer page should cover: - Common problems: unclear scope,
delayed payment, changing expectations and unfamiliar clients. - How
TrustLink helps. - A realistic example workflow. - A clear CTA to get
started.

#### E. For businesses ▾

Purpose: explain business use cases while keeping the first release
grounded in what the product supports.

Dropdown items:

1.  **Work with independent professionals**
    -   Create clearer agreements with freelancers, contractors and
        service providers.
    -   Destination: `/for-businesses#professionals`.
2.  **Manage project milestones**
    -   Organize deliverables, acceptance and payment stages.
    -   Destination: `/for-businesses#milestones`.
3.  **Create a clearer transaction process**
    -   Keep agreement terms and transaction activity organized.
    -   Destination: `/for-businesses#workflow`.

The business page should focus initially on service and project
transactions. Do not claim that physical-goods logistics, supplier
verification, invoicing, team permissions or enterprise procurement are
already supported unless confirmed in the actual product.

#### F. Resources ▾

Purpose: provide education and support without making the navigation
feel crowded.

Dropdown items:

1.  **Help center**
    -   Answers to common account, wallet, agreement and escrow
        questions.
    -   Destination: `/help`.
2.  **Guides**
    -   Educational material about safer online transactions, agreements
        and escrow.
    -   Destination: `/guides`.
3.  **Frequently asked questions**
    -   Concise answers about TrustLink, wallet connection, AI research
        and escrow.
    -   Destination: `/faq`.
4.  **Security**
    -   Explain wallet control, transaction authorization, data handling
        and security boundaries.
    -   Destination: `/security`.

If these destinations do not exist yet, create a simple planned
route/section only when approved. Do not leave dead links. Until a page
exists, use an existing homepage section anchor or temporarily hide the
item.

#### G. Sign in

-   Direct link to the existing login/wallet connection screen.
-   Destination: use the actual existing login route discovered in the
    repository.
-   Do not create a second login implementation.

#### H. Launch app

-   Primary CTA in the header.
-   Destination: the same existing login/wallet connection route.
-   The label may be "Launch app" in the header and "Get started" in the
    hero.
-   Both actions must have real navigation behaviour.

------------------------------------------------------------------------

## 5. Dropdown interaction specification

Dropdowns must behave like real navigation controls, not static visual
elements.

### Desktop behaviour

-   Clicking a trigger opens its dropdown.
-   The arrow rotates or changes state when the dropdown is open.
-   Clicking the same trigger closes it.
-   Clicking another dropdown closes the previous one and opens the
    selected one.
-   Clicking outside the dropdown closes it.
-   Pressing `Escape` closes the dropdown and returns focus to its
    trigger.
-   Selecting a link navigates to the destination and closes the
    dropdown.
-   Hover may be used as a secondary enhancement, but click must work.
    Do not make hover the only way to open a menu.
-   Dropdown panels should be aligned to the header and must not
    overflow the viewport.
-   Use a short, subtle opacity/translate animation. Avoid large
    spring/bounce motion.

### Keyboard and accessibility behaviour

-   Triggers must be real buttons with accessible names.
-   Use `aria-expanded` and `aria-controls` where appropriate.
-   Links must be actual links/router links, not clickable generic
    containers.
-   Keyboard users must be able to reach every item using Tab.
-   Support Enter and Space to open/activate triggers.
-   Support Escape to close.
-   Maintain visible focus indicators.
-   Do not trap focus inside an ordinary navigation dropdown.
-   Ensure colour contrast and adequate target sizes.

Use a navigation-menu pattern for site navigation, not an application
command-menu pattern. Radix Navigation Menu is a useful reference for
navigation links, submenus, focus management and keyboard interactions.
Radix Dropdown Menu is better suited to action menus such as a profile
menu, not necessarily the main website navigation.

### Mobile behaviour

-   Replace the desktop links with a compact menu button.
-   Open a side drawer or full-height mobile navigation panel.
-   Dropdown groups become expandable accordion sections.
-   Each group can expand/collapse independently or use a single-open
    accordion, whichever is simpler and clearer.
-   Keep "Sign in" and "Launch app" clearly visible in the mobile menu.
-   Close the menu after navigation.
-   Ensure the panel is scrollable on short screens and respects device
    safe areas.
-   Do not force a desktop mega-menu onto mobile.

### Suggested menu layout

Product dropdown:

  Link                 Supporting text
  -------------------- ----------------------------------------------
  TradeGuard AI        Research a counterparty before you transact.
  Agreements           Make expectations and milestones clear.
  Protected payments   Manage funds through milestone-based escrow.

Freelancers dropdown:

  -----------------------------------------------------------------------
  Link                                Supporting text
  ----------------------------------- -----------------------------------
  Get paid with clearer terms         Agree on scope and payment
                                      expectations.

  Protect project milestones          Connect deliverables to payment
                                      stages.

  Build a transaction record          Keep a clearer history of completed
                                      work.
  -----------------------------------------------------------------------

Businesses dropdown:

  -----------------------------------------------------------------------
  Link                                Supporting text
  ----------------------------------- -----------------------------------
  Work with professionals             Structure projects with contractors
                                      and freelancers.

  Manage milestones                   Track deliverables and payment
                                      stages.

  Organize transactions               Keep terms and activity in one
                                      workflow.
  -----------------------------------------------------------------------

Resources dropdown:

  Link          Supporting text
  ------------- -----------------------------------------
  Help center   Find help with using TrustLink.
  Guides        Learn about safer digital transactions.
  FAQs          Get answers to common questions.
  Security      Understand TrustLink's security model.

------------------------------------------------------------------------

## 6. Homepage section-by-section specification

Build the homepage from independent components. Each section should have
a clear responsibility and should be easy to locate in the codebase.

### 6.1 `PublicHeader`

Purpose: brand identity and public-site navigation.

Contents: - TrustLink shield/logo and wordmark. - Desktop navigation. -
Product dropdown. - How it works direct link. - TradeGuard AI direct
link. - For freelancers dropdown. - For businesses dropdown. - Resources
dropdown. - Sign in link. - Launch app CTA. - Mobile menu trigger and
mobile drawer.

Visual: - Ivory/white background. - Thin subtle bottom border. - Compact
height. - Logo aligned left, links centered, CTA actions right. - Sticky
behaviour may be enabled after initial scroll.

### 6.2 `HeroSection`

Purpose: communicate TrustLink's value within a few seconds.

Headline: **Make every deal a deal you can trust.**

Supporting text: "Research counterparties, agree on clear terms, and
protect payments with milestone-based escrow --- all in one place."

Actions: - Primary: **Get started** → existing login route. - Secondary:
**See how it works** → `/#how-it-works` or `/how-it-works`.

Hero visual: - One refined TrustLink shield or brand visual. - One
floating/product agreement card showing a project title, milestone
progress and escrow state. - Keep the UI visual credible and legible. -
Avoid random token/coin imagery. - Avoid fake customer names, logos or
real-looking financial claims. - Any amounts used must be marked as
illustrative.

Responsive: - Desktop: two-column composition, text left and visual
right. - Mobile: headline and actions first, visual beneath. - Headline
must wrap naturally without clipping.

### 6.3 `TrustBenefitsBar`

Purpose: summarize the three central benefits.

Items: 1. Know who you're dealing with. 2. Agree on clear terms. 3. Keep
payments protected.

Use small consistent icons and concise labels. This should be a slim
horizontal strip, not a large card grid. Stack or horizontally scroll
carefully on mobile; do not create overflow.

### 6.4 `HowItWorksSection`

Purpose: make the product workflow understandable.

Title: **One clear process. Every step protected.**

Steps: 1. Research --- use TradeGuard AI to review available
counterparty information. 2. Agree --- create and accept clear terms and
milestones. 3. Escrow & complete --- fund the agreement and manage
authorized milestone releases.

Note: The marketing explanation may show four stages (Research, Agree,
Escrow, Complete) while the homepage process layout can group Escrow and
Complete into the third visual step. Keep the meaning consistent.

### 6.5 `ProductPreviewSection`

Purpose: show that TrustLink is a real product, not only a concept.

Composition: - Left: accurate screenshot/mockup of the actual TrustLink
dashboard or agreement detail screen. - Right: heading "TradeGuard AI"
or "A clearer way to transact". - Supporting copy explaining research
and protected transactions. - CTA to the TradeGuard AI page or login.

Important: - Prefer a screenshot from the actual implemented app once
the UI is ready. - Until then, use a clearly illustrative mockup. - Do
not represent unimplemented controls as working features. - Do not
invent transaction metrics.

### 6.6 `FeatureHighlights`

Purpose: briefly explain the three core product capabilities.

Feature 1 --- TradeGuard AI: "Research counterparties with AI-assisted
insights and available evidence."

Feature 2 --- Agreements: "Create and manage clear agreements with
responsibilities and milestones."

Feature 3 --- Protected payments: "Use supported escrow workflows to
manage funding and authorized releases."

Use three balanced columns on desktop and a vertical stack on mobile.
Each item should have a simple icon, heading, short description and
optional text link. Avoid oversized decorative cards.

### 6.7 `SecuritySection`

Purpose: explain the product's trust and security approach without
making absolute promises.

Suggested heading: **Built for trust. Designed for transparency.**

Explain: - Users connect and authorize with their own wallet. - Private
keys and seed phrases must never be requested by TrustLink. - Escrow
actions are governed by the on-chain program and its authorization
rules. - AI research is informational and should show
evidence/limitations. - Agreements and transaction activity provide a
clearer record of what was agreed and what happened.

Do not claim an external audit, formal certification, guaranteed
recovery, insurance coverage or zero-risk security unless verified.

### 6.8 `FinalCTASection`

Purpose: give visitors one clear next action after they understand the
product.

Suggested heading: **Move forward with confidence.**

Supporting text: "Bring clearer agreements and protected payments into
your next transaction."

Button: **Launch TrustLink** → existing login route.

Visual: - Deep teal/dark navy surface. - Restrained mint accent. -
Strong contrast. - Keep copy short.

### 6.9 `PublicFooter`

Purpose: secondary navigation, support and legal access.

Columns: - Brand: TrustLink logo and short positioning line. - Product:
TradeGuard AI, Agreements, Protected payments. - Company: About
TrustLink, Contact (only if actual destination exists). - Resources:
Help center, Guides, FAQs, Security. - Legal: Terms of Service, Privacy
Policy.

Footer bottom: - Copyright. - Social links only when official URLs are
known and confirmed. - Network/technology statement only if accurate and
approved.

Do not invent social profile URLs, company addresses, support email
addresses or legal documents.

------------------------------------------------------------------------

## 7. Public pages to plan

The homepage navigation implies additional public destinations. Build
the homepage first, but keep the route plan understandable.

  -----------------------------------------------------------------------
  Route                   Page                    Initial scope
  ----------------------- ----------------------- -----------------------
  `/`                     Homepage                Full public
                                                  introduction

  `/how-it-works`         How it works            Research, agree,
                                                  escrow, complete

  `/tradeguard-ai`        TradeGuard AI           Research purpose,
                                                  workflow, evidence and
                                                  limitations

  `/for-freelancers`      For freelancers         Freelancer use cases
                                                  and transaction flow

  `/for-businesses`       For businesses          Service/project use
                                                  cases and milestone
                                                  workflow

  `/agreements`           Agreements              Explain clear terms,
                                                  parties and milestones

  `/escrow`               Protected payments      Explain escrow
                                                  lifecycle and user
                                                  authorization

  `/help`                 Help center             Help topics; build only
                                                  when content is
                                                  available

  `/guides`               Guides                  Educational content;
                                                  build only when content
                                                  is available

  `/faq`                  FAQs                    Product and wallet
                                                  questions

  `/security`             Security                Wallet, authorization,
                                                  AI and data boundaries

  `/login`                Wallet connection       Existing login route;
                                                  do not duplicate
  -----------------------------------------------------------------------

Some destinations can initially be homepage anchors instead of separate
pages. Do not create empty pages just to fill out the navigation.
Prioritize the homepage, then implement the destination pages in
approved stages.

------------------------------------------------------------------------

## 8. Component-based code organization

The project already uses Expo Router, React Native, TypeScript and React
Native Web. Do not convert the project to Next.js or replace its
architecture for this task.

First inspect the existing repository, route groups, styles, installed
packages and shared UI components. Then propose the exact file changes
before editing.

Suggested organization (adapt to the existing conventions rather than
forcing a restructure):

``` text
apps/app/src/
├── app/
│   ├── (public)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── how-it-works.tsx
│   │   ├── tradeguard-ai.tsx
│   │   ├── for-freelancers.tsx
│   │   ├── for-businesses.tsx
│   │   ├── agreements.tsx
│   │   ├── escrow.tsx
│   │   ├── help.tsx
│   │   ├── guides.tsx
│   │   ├── faq.tsx
│   │   └── security.tsx
│   │
│   ├── (auth)/
│   │   └── ... existing login route; preserve actual route
│   │
│   └── (app)/
│       └── ... existing authenticated application routes
│
├── components/
│   ├── public/
│   │   ├── PublicHeader.tsx
│   │   ├── DesktopNavigation.tsx
│   │   ├── MobileNavigation.tsx
│   │   ├── NavigationDropdown.tsx
│   │   ├── PublicFooter.tsx
│   │   ├── HeroSection.tsx
│   │   ├── TrustBenefitsBar.tsx
│   │   ├── HowItWorksSection.tsx
│   │   ├── ProductPreviewSection.tsx
│   │   ├── FeatureHighlights.tsx
│   │   ├── SecuritySection.tsx
│   │   └── FinalCTASection.tsx
│   │
│   └── ... existing shared/app components
│
├── constants/
│   └── public-navigation.ts
│
├── hooks/
│   └── ... existing hooks; add menu hook only if needed
│
├── theme/
│   └── ... existing theme; extend rather than duplicate
│
└── ...
```

### Component responsibilities

-   `index.tsx`: compose the homepage sections only. Keep it short and
    readable.
-   `PublicHeader`: header layout and responsive breakpoint behaviour.
-   `DesktopNavigation`: desktop links and dropdown triggers.
-   `MobileNavigation`: mobile menu drawer and expandable groups.
-   `NavigationDropdown`: reusable dropdown panel; receive its content
    as props.
-   `public-navigation.ts`: one source of truth for navigation labels,
    descriptions and hrefs.
-   Each homepage section: own its layout and section-specific content.
-   `PublicFooter`: footer columns and legal/resource links.

Do not place the entire homepage in one large component. Do not
duplicate navigation arrays in multiple components. Do not mix API
calls, wallet authentication logic or database logic into marketing
components.

### Component naming

Use descriptive names. Avoid vague names such as `Section1`, `Box2`,
`NewHeader` or `CardThing`.

Keep files reasonably small. Extract a subcomponent when it has a
distinct responsibility or is reused. Do not create dozens of tiny
components with no meaningful benefit.

------------------------------------------------------------------------

## 9. Routing and application boundaries

The public website and authenticated app must remain separate.

Expected conceptual structure:

``` text
Public visitor
    |
    v
Homepage (/)
    |
    +--> Product information pages
    |
    +--> How it works
    |
    +--> Resources
    |
    +--> Sign in / Launch app
              |
              v
       Existing wallet login
              |
              v
       Existing authenticated app
```

Implementation rules:

-   Use the existing Expo Router navigation approach.
-   Discover the actual login route before wiring buttons.
-   Preserve existing `(app)` routes and authentication guards.
-   A public visitor must be able to open the homepage without being
    redirected to login.
-   Authenticated app routes must continue to enforce authentication as
    they currently do.
-   After login, preserve the current redirect behaviour unless a change
    is explicitly approved.
-   Do not create duplicate wallet connection screens.
-   Do not rename or move existing routes without explaining the effect
    and obtaining approval.

------------------------------------------------------------------------

## 10. Responsive design requirements

### Desktop

-   Full horizontal header.
-   Dropdown panels positioned relative to their triggers or a shared
    navigation viewport.
-   Two-column hero.
-   Three-column feature row.
-   Horizontal process steps.
-   Product preview with interface mockup and explanatory copy.

### Tablet

-   Reduce navigation gaps and typography carefully.
-   Dropdown panels must fit the viewport.
-   Hero may remain two columns only if content remains readable.
-   Feature columns may become two columns.

### Mobile

-   Compact logo and menu trigger.
-   Side drawer or full-screen navigation panel.
-   Accordion-style dropdown groups.
-   Hero content stacked.
-   Buttons full width where appropriate.
-   Process steps vertically stacked.
-   Feature highlights stacked.
-   Product preview adapted to narrow width; do not simply shrink
    desktop screenshots until unreadable.
-   No horizontal overflow.
-   Respect safe-area insets.
-   Keep readable font sizes and comfortable touch targets.

Test at minimum: - Small mobile width (approximately 360px). - Common
mobile width (approximately 390--430px). - Tablet width. - Desktop width
(approximately 1280--1440px).

------------------------------------------------------------------------

## 11. Motion and interaction

Motion should feel refined and purposeful.

Allowed: - Dropdown fade/slide transition. - Arrow rotation when a
dropdown opens. - Subtle hero visual entrance. - Small hover/focus
transitions on links and buttons. - Gentle reveal of sections if the
project already has an animation solution.

Avoid: - Continuous distracting animations. - Large spring/bounce
effects. - Scroll hijacking. - Animations that delay navigation. -
Animating every card independently. - Heavy video or 3D assets that
damage page performance.

Respect reduced-motion preferences where supported.

------------------------------------------------------------------------

## 12. Accessibility and usability

-   Use semantic headings in order.
-   Use real links for navigation and real buttons for actions.
-   Add accessible labels to icon-only controls.
-   Maintain keyboard access to all navigation.
-   Show focus states.
-   Ensure contrast for text, buttons and statuses.
-   Do not communicate status using colour alone.
-   Keep interactive target sizes comfortable on touch devices.
-   Provide meaningful alt text for informative images; decorative
    images should not add redundant screen-reader content.
-   Dropdowns must close on Escape and outside interaction.
-   Mobile navigation must be operable without hover.
-   Use reduced-motion alternatives.

------------------------------------------------------------------------

## 13. Performance and asset guidance

-   Prefer optimized static assets over large background videos.
-   Reuse existing logo and brand assets if available.
-   Do not create a new logo unless the existing logo is missing or the
    user approves a redesign.
-   Avoid large images that shift page layout while loading.
-   Use correct image dimensions/aspect ratios.
-   Lazy-load below-the-fold imagery where supported.
-   Avoid unnecessary animation libraries.
-   Avoid adding packages until the existing package manifest has been
    inspected.
-   Keep the public homepage fast on mobile networks.

------------------------------------------------------------------------

## 14. Implementation boundaries and product truth

The homepage is a marketing and education surface. It must not imply
features are already live if they are not.

Before writing product claims, inspect the existing app, API and Anchor
program.

Specifically verify: - Current TradeGuard AI implementation and
supported inputs. - Actual agreement creation and acceptance
behaviour. - Current escrow program capabilities and supported
token/network. - Current wallet integration status. - Existing security
controls. - Whether Trust Passport/reputation data is implemented or
planned. - Whether help, legal, social and contact destinations exist.

If a capability is planned but not implemented, label it as planned or
omit it from the public site until approved.

Do not: - Claim Phantom/Solflare integration is live if the current app
only has a development software wallet. - Claim AI verification is
definitive. - Claim that escrow guarantees recovery or eliminates
risk. - Claim that every transaction is automatically protected without
user action. - Invent partner integrations, audits, certifications or
testimonials. - Hardcode sample account metrics as real platform
statistics.

------------------------------------------------------------------------

## 15. Recommended implementation sequence

Do not build every public page in one uncontrolled task.

### Phase 1 --- Repository inspection and plan

1.  Inspect current Expo Router route structure.
2.  Locate the existing login route and authentication guard.
3.  Inspect the current public/app layout and styling conventions.
4.  Inspect installed icon, animation, font and UI dependencies.
5.  Locate the existing logo and brand assets.
6.  Identify the cleanest way to add public routes without breaking
    authenticated routes.
7.  Present a file-by-file implementation plan and wait for approval.

### Phase 2 --- Homepage foundation

1.  Create or adapt the public route layout.
2.  Build `PublicHeader`.
3.  Build desktop dropdown navigation.
4.  Build responsive mobile navigation.
5.  Build `HeroSection`.
6.  Add the remaining homepage sections.
7.  Build `PublicFooter`.
8.  Wire all CTAs to the existing login route or real public
    destinations.

### Phase 3 --- Validation

1.  Run the existing TypeScript/typecheck command.
2.  Run the web app using the project's existing Expo script.
3.  Test desktop and mobile layouts.
4.  Test each dropdown with mouse, touch and keyboard.
5.  Test outside click and Escape behaviour.
6.  Test all navigation links.
7.  Confirm public homepage loads without authentication.
8.  Confirm authenticated routes and login still work.
9.  Report screenshots, files changed, tests and known limitations.

### Phase 4 --- Additional public pages

Implement one approved page at a time: 1. How it works. 2. TradeGuard
AI. 3. For freelancers. 4. For businesses. 5. Agreements. 6. Protected
payments. 7. Help, guides, FAQ and security as real content becomes
available.

------------------------------------------------------------------------

## 16. Definition of done

The homepage task is complete only when:

-   The public homepage is the first screen at the website root.
-   The approved minimal premium visual direction is followed.
-   The page explains TrustLink without requiring a wallet connection.
-   Product capabilities and limitations are described accurately.
-   Header navigation is responsive.
-   Dropdowns work with click/touch and keyboard.
-   Mobile navigation is usable.
-   Get started, Sign in and Launch app navigate to the actual existing
    login route.
-   No dead links are introduced.
-   No existing authenticated route is broken.
-   The homepage is componentized and easy to understand.
-   TypeScript checks pass.
-   The Expo web app runs.
-   Desktop and mobile browser checks are completed.
-   Devin provides a clear implementation report and does not proceed to
    unrelated features without approval.

------------------------------------------------------------------------

## 17. Instructions to Devin AI

You are working in the existing TrustLink repository. This document is
the product/design specification for the public website.

**Important working rules:**

1.  Start by inspecting the repository. Do not edit files immediately.
2.  Do not assume route names, dependencies or file structure. Verify
    them.
3.  Present the proposed file changes and route strategy first.
4.  Wait for the user's approval before implementation.
5.  Implement one phase at a time.
6.  Preserve existing authentication, wallet, API and authenticated
    application functionality.
7.  Reuse installed packages and existing design tokens where possible.
8.  Do not install dependencies without explaining why and requesting
    approval.
9.  Do not modify backend, database or Anchor program code for this
    public website task.
10. After each phase, report files changed, design decisions, tests and
    anything still incomplete.
11. Do not continue to the next phase without the user's approval.

**First response expected from you:** a concise repository inspection
report, the current route/login discovery, the recommended public-route
integration, the exact proposed files to create or modify, and any
risks. Make no code changes until approval.

------------------------------------------------------------------------

## 18. Design and implementation references

Use these as technical and design references, not as permission to copy
another product's branding.

-   [Radix UI --- Navigation
    Menu](https://www.radix-ui.com/primitives/docs/components/navigation-menu):
    navigation triggers, content panels, keyboard behaviour, focus
    management and responsive composition.
-   [Radix UI --- Dropdown
    Menu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu):
    accessible action-menu behaviour, focus handling, Escape handling
    and keyboard navigation. Use this pattern for action menus where
    appropriate; the main website navigation should follow a
    navigation-menu pattern.
-   [Radix UI --- Primitives](https://www.radix-ui.com/primitives):
    accessible, unstyled building blocks for custom interfaces.
-   [UI/UX Atlas --- Navigation
    Patterns](https://www.uiuxatlas.com/lessons/information-architecture/navigation-patterns-and-components/):
    information architecture and choosing desktop/mobile navigation
    patterns.
-   [Dribbble --- Fintech landing
    pages](https://dribbble.com/search/fintech-landing-page): visual
    exploration.
-   [Dribbble --- SaaS
    navigation](https://dribbble.com/search/saas-navigation): navigation
    and dropdown inspiration.
-   [Behance --- Fintech website
    design](https://www.behance.net/search/projects/fintech%20website):
    full website case-study inspiration.

The implementation must remain consistent with the existing Expo/React
Native Web project. Web-only reference libraries should not be added
automatically; choose a compatible implementation after repository
inspection.
