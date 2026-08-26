/**
 * SAGAR777 design tokens that live in TypeScript rather than CSS —
 * currently just the icon sizing scale for `lucide-react`, which is
 * documented in /docs/DESIGN_SYSTEM.md.
 *
 * Not yet applied to any component (Phase 1 is tokens-only). Later
 * phases should import ICON_SIZE instead of passing ad-hoc numbers
 * to lucide icons.
 */
export const ICON_SIZE = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 24,
} as const;

export type IconSizeToken = keyof typeof ICON_SIZE;
