/**
 * Single source of truth for public website navigation.
 * Hrefs pointing at "/#..." are homepage section anchors used until the
 * dedicated public pages are approved and built — no dead links.
 * Items with `href: null` render as disabled "Coming soon" entries.
 */

export interface PublicNavLink {
  label: string;
  description: string;
  href: string | null;
}

export interface PublicNavItem {
  label: string;
  /** Direct link when the item has no dropdown. */
  href?: string;
  children?: PublicNavLink[];
}

export const PUBLIC_NAV_ITEMS: PublicNavItem[] = [
  {
    label: "Product",
    children: [
      {
        label: "TradeGuard AI",
        description: "Research a counterparty before you transact.",
        href: "/#tradeguard",
      },
      {
        label: "Agreements",
        description: "Make expectations and milestones clear.",
        href: "/#agreements",
      },
      {
        label: "Protected payments",
        description: "Manage funds through milestone-based escrow.",
        href: "/#escrow",
      },
      {
        label: "Explore all features",
        description: "See the full TrustLink workflow.",
        href: "/#product",
      },
    ],
  },
  { label: "How it works", href: "/#how-it-works" },
  { label: "TradeGuard AI", href: "/#tradeguard" },
  {
    label: "For freelancers",
    children: [
      {
        label: "Get paid with clearer terms",
        description: "Agree on scope and payment expectations.",
        href: "/#agreements",
      },
      {
        label: "Protect project milestones",
        description: "Connect deliverables to payment stages.",
        href: "/#escrow",
      },
      {
        label: "Build a transaction record",
        description: "Keep a clearer history of completed work.",
        href: "/#product",
      },
    ],
  },
  {
    label: "For businesses",
    children: [
      {
        label: "Work with professionals",
        description: "Structure projects with contractors and freelancers.",
        href: "/#agreements",
      },
      {
        label: "Manage milestones",
        description: "Track deliverables and payment stages.",
        href: "/#escrow",
      },
      {
        label: "Organize transactions",
        description: "Keep terms and activity in one workflow.",
        href: "/#product",
      },
    ],
  },
  {
    label: "Resources",
    children: [
      {
        label: "Security",
        description: "Understand TrustLink's security model.",
        href: "/#security",
      },
      {
        label: "Help center",
        description: "Find help with using TrustLink.",
        href: null,
      },
      {
        label: "Guides",
        description: "Learn about safer digital transactions.",
        href: null,
      },
      {
        label: "Frequently asked questions",
        description: "Get answers to common questions.",
        href: null,
      },
    ],
  },
];

export const PUBLIC_AUTH_ACTIONS = [
  { label: "Sign in", href: "/login" },
  { label: "Launch app", href: "/login", primary: true },
] as const;
