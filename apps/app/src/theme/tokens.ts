/**
 * TrustLink design tokens.
 * Source of truth: docs/03-DESIGN-UI-UX-BRANDING.md §3.
 * Do not scatter raw hex values through components — import from here.
 */

export const colors = {
  brand: {
    950: "#102A2A",
    800: "#174746",
    700: "#1F6660",
    600: "#278477",
    100: "#E4F2EF",
  },
  canvas: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceMuted: "#F0F3F1",
  textPrimary: "#172321",
  textSecondary: "#63716D",
  border: "#E1E8E4",
  success: "#237A55",
  successBg: "#E8F5ED",
  warning: "#9A6716",
  warningBg: "#FFF4DD",
  danger: "#B54747",
  dangerBg: "#FCECEC",
  info: "#356A9A",
  infoBg: "#EAF2FA",
} as const;

/** 4px base scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 */
export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const radius = {
  card: 14,
  input: 11,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: "700" as const },
  pageTitle: { fontSize: 28, lineHeight: 34, fontWeight: "700" as const },
  sectionTitle: { fontSize: 20, lineHeight: 26, fontWeight: "600" as const },
  cardTitle: { fontSize: 16, lineHeight: 22, fontWeight: "600" as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" as const },
  meta: { fontSize: 12.5, lineHeight: 18, fontWeight: "400" as const },
  button: { fontSize: 15, lineHeight: 20, fontWeight: "600" as const },
} as const;

export type ColorToken = keyof typeof colors;
export type SpacingToken = keyof typeof spacing;
