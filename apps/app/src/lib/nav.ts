export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

/** Desktop sidebar order — docs/03 §5. */
export const SIDEBAR_ITEMS: NavItem[] = [
  { label: "Overview", href: "/overview", icon: "home-outline" },
  { label: "TradeGuard", href: "/research", icon: "search-outline" },
  { label: "Agreements", href: "/agreements", icon: "document-text-outline" },
  { label: "Escrow activity", href: "/activity", icon: "time-outline" },
  { label: "Disputes", href: "/disputes", icon: "alert-circle-outline" },
  { label: "Trust profile", href: "/profile", icon: "person-outline" },
  { label: "Settings", href: "/settings", icon: "settings-outline" },
];

/** Mobile bottom tabs — docs/03 §5 (subset of sidebar destinations). */
export const TAB_ITEMS: NavItem[] = [
  { label: "Home", href: "/overview", icon: "home-outline" },
  { label: "Research", href: "/research", icon: "search-outline" },
  { label: "Agreements", href: "/agreements", icon: "document-text-outline" },
  { label: "Activity", href: "/activity", icon: "time-outline" },
  { label: "Profile", href: "/profile", icon: "person-outline" },
];
