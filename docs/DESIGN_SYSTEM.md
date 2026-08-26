# SAGAR777 — Design System (Phase 1)

Royal · Elegant · Quiet · Modern Indian · Editorial · Expensive.

All tokens live in `src/app/globals.css` as CSS custom properties, exposed
to Tailwind v4 via `@theme inline` so they generate ordinary utility
classes (`bg-wine-600`, `text-ink-soft`, `rounded-card`, ...). Nothing in
this phase changed page layouts or component markup — recalibrating the
tokens is what applies the new palette across the whole app, since every
existing component already reads these variable names.

## Colors

Nine canonical brand colors, defined once in `:root` and never
hand-copied elsewhere:

| Token | Hex | Role |
|---|---|---|
| `--sagar-deep-wine` | `#3A171C` | Primary brand color — CTAs, primary buttons, active states |
| `--sagar-dark-maroon` | `#241013` | Deepest surfaces — dark hero overlays, footer, `wine-900` |
| `--sagar-ivory` | `#F7F3EC` | Primary page background |
| `--sagar-warm-cream` | `#EFE7DA` | Secondary/alternating section background |
| `--sagar-antique-gold` | `#B08D57` | Accent — dividers, icons, badges. Used sparingly, never as a fill |
| `--sagar-champagne` | `#D8C3A5` | Soft gold tint — hovers, tag backgrounds |
| `--sagar-charcoal` | `#171515` | Primary text color |
| `--sagar-muted` | `#6F6662` | Secondary/supporting text |
| `--sagar-white` | `#FFFFFF` | Pure white — cards on dark sections, reversed text |

Everything else (`wine-50…900`, `gold-50…600`, `shell`, `shell-deep`,
`sand`, `ink`, `ink-soft`) is **derived** from these nine via
`color-mix()`, so the whole scale stays in lockstep with a single edit.
Use the numbered scale in components (it already generates the right
Tailwind utilities); use the canonical names (`bg-champagne`,
`text-charcoal`, etc.) when a component wants a color that isn't part of
the numbered scale.

`--color-emerald-600` / `--color-emerald-800` are a **functional accent**,
not part of the nine-color brand palette. The existing codebase uses them
for discount badges and success messages; they were retoned to a deeper,
more muted green so they don't read as a generic "ecommerce green," but a
later phase should decide whether to fold them into gold/wine instead.

**Rule: gold is an accent, not a fill.** Use `gold-600` for icons,
dividers, small badges and hover underlines — never as a large background
fill. Reserve `gold-400`/`gold-100` for the rare solid-gold CTA the brand
story section already uses.

## Typography

- **Display / editorial** (hero headings, collection titles, brand
  storytelling): `font-display` → Cormorant Garamond (serif), with Marcellus as the loaded fallback, weights 400/500/600
  only — don't use `font-bold`, it isn't loaded and will fake-bold.
- **UI / body** (nav, body copy, buttons, prices, forms): `font-sans` →
  Inter, weights 400/500/600.

New display scale (supplements Tailwind's default `text-*` scale, which
still covers body/UI sizes):

| Class | Size | Line-height |
|---|---|---|
| `text-eyebrow` | 11px | 1 |
| `text-display-sm` | 28px | 1.15 |
| `text-display-md` | 36px | 1.1 |
| `text-display-lg` | 44px | 1.08 |
| `text-display-xl` | 56px | 1.05 |
| `text-display-2xl` | 68px | 1.02 |

Letter-spacing scale (the app previously had 8 different ad-hoc tracking
values — `0.04em` through `0.3em` — scattered across components; this
formalizes them for new work):

| Token | Value | Use |
|---|---|---|
| `--tracking-display` | `0.01em` | Serif headings — tight, elegant |
| `--tracking-body` | `0.01em` | Running body copy |
| `--tracking-ui` | `0.08em` | Buttons, subheads |
| `--tracking-eyebrow` | `0.2em` | Uppercase micro-labels, nav |

## Spacing & breakpoints

No custom spacing scale or breakpoints were introduced — the app already
uses Tailwind's default spacing scale and `sm`/`md`/`lg` breakpoints
consistently (91 `md:`, 6 `sm:`, 4 `lg:` across the codebase), so
overriding them would add risk without benefit. Keep using the defaults.

## Borders & radius

SAGAR777 is sharp-edged, not rounded — this is core to the "quiet,
expensive" feel and distinguishes it from generic ecommerce templates.

- `--radius-card` (`2px`) → `rounded-card` — the only radius cards/panels
  should use.
- `--radius-control` (`0px`) → `rounded-control` — buttons and inputs
  stay square, matching the existing `Button`/`Input` components.
- `--border-width-hairline` (`1px`) — the only border weight in the
  system. No thick borders, no double borders except the intentional
  `.sagar-divider`.

Avoid: large corner radii, drop shadows, gradients (beyond the existing
restrained `.sagar-divider`/`motif` treatments), neon or saturated color.

## Buttons

Defined in `src/components/ui/button.tsx` and kept intentionally restrained:

| Variant | Use |
|---|---|
| `primary` | `bg-wine-600` fill, `hover:bg-wine-800` — main CTAs |
| `outline` | Hairline border, wine on hover — secondary actions |
| `ghost` | Text-only, wine on hover — tertiary/inline actions |
| `link` | Underline on hover — inline text actions |

## Cards

`.sagar-card` (new, opt-in utility class, not yet applied to any page):
white surface, hairline border at 12% ink opacity, `rounded-card`, no
shadow. Intended for product cards, account panels, and admin surfaces in
later phases.

## Icons

`lucide-react` uses the shared `ICON_SIZE` token scale from
`src/lib/design-tokens.ts`. Components should import the scale rather than
passing raw pixel values. The recommended scale is:

| Name | Size |
|---|---|
| `xs` | 14 |
| `sm` | 16 |
| `md` | 18 |
| `lg` | 20 |
| `xl` | 24 |

Customer-facing and admin component icons have been migrated to this shared scale;
use the named token for all new icon instances.

## Current implementation notes

- No database schema, RLS policy, or Supabase auth flow changed.
- No dependency added or removed.
- Display font is Cormorant Garamond + Inter for UI/body, wired via `next/font/google` in `src/app/layout.tsx`.
- Hero imagery and the locked SAGAR777 logo artwork remain unchanged; only logo presentation sizing was adjusted.
