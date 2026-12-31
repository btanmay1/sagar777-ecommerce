# SAGAR777

Premium Indian women's ethnic-wear e-commerce site — M/S Sagar Sarees, Meerut.

## What's built (Phase 2 through Phase 6.5)

- Next.js 15 App Router + TypeScript + Tailwind v4
- Full design token system (`src/app/globals.css`) — wine/gold/shell/ink/emerald
  palette grounded in bridal textile dyeing, Fraunces + Inter type pairing
- Hand-rolled shadcn-style UI primitives (`Button`, `Badge`) — the shadcn CLI
  needs `ui.shadcn.com`, unreachable from the build sandbox, so these were
  written directly; fully compatible if you run the CLI yourself later
- Homepage: announcement bar, responsive navbar with category dropdown and
  mobile menu, editorial hero, featured collection grid, category showcase,
  brand story, newsletter, footer with real SAGAR777 contact details
- Product card with wishlist micro-interaction, discount badge, quick-view
  reveal, stock status
- Supabase client/server helpers (`src/lib/supabase/`), ready for Phase 4/5
- `CLAUDE.md` — full project memory for continuing with Claude Code
- `.env.example` — every environment variable documented, no real secrets
- **Database** (`supabase/migrations/0001`–`0010`): full schema, RLS on
  every table, and the entire order/payment state machine as ten
  SECURITY DEFINER Postgres functions — see `docs/DATABASE.md` for the ER
  diagram and function reference. Smoke-tested end-to-end locally,
  including a stock-race-condition and role-bypass check. Not yet applied
  to a real Supabase project — see `supabase/migrations/README.md`.
- `src/lib/payments/` — `PaymentService` interface + `ManualUpiPayment`,
  ready for `RazorpayPayment` to be added later without touching checkout
- **Auth** (Phase 5): Supabase Auth email/password sign up, sign in, sign
  out, forgot/reset password, session-refresh middleware, and route
  protection — `/account/*` and `/checkout/*` require sign-in,
  `/admin/*` requires `profiles.role = 'owner'` and is re-verified
  server-side in addition to middleware. Customer dashboard shell
  (Overview, Orders, Wishlist, Addresses, Security) and the owner console
  shell are both live, with placeholders for sections that land in later
  phases. Browsing, search, and wishlist/cart stay open to guests —
  login is only required to place an order, per spec.
- **Catalog** (Phase 6): `/collections`, `/collections/[slug]` (filters +
  sort, URL-driven), `/products/[slug]` (gallery, variant selection, live
  stock, related products), `/search` — all backed by the real
  `products`/`categories`/`inventory` tables via `src/lib/catalog/`, with
  clear empty states (never demo data) until real products exist.
- **Security hardening** (Phase 6.5): `supabase/migrations/0011` — fixes
  a confirmed privilege-escalation path (customers could self-promote to
  owner) and locks down direct RPC access to `adjust_inventory`/
  `log_audit_event`. Every fix was verified by actually attempting the
  exploit against a real local Postgres instance, not just by reading
  the SQL. Full writeup and exploit results are in `CLAUDE.md`.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in Supabase values once Phase 4/5 are done
npm run dev
```

Open http://localhost:3000.

Note: `next/font/google` needs internet access to fonts.googleapis.com — this
works normally on your machine and on Vercel, it was only unreachable inside
the isolated build sandbox used to generate this scaffold.

## What's placeholder, deliberately

- Product imagery is colored panels labeled "photography placeholder" —
  swap for real campaign/product photography before launch, not stock photos
- `src/lib/demo-products.ts` — six clearly-labeled demo products for design
  review, not real inventory
- Newsletter form has no submit handler yet

## Next steps

Continue with Claude Code from this folder — it will read `CLAUDE.md`
automatically. Next up per the roadmap: Phase 7 (customer dashboard
wired to real addresses/orders), then Phase 8 (cart + order request
flow — this is what makes the product page's "Request This Style"
button do something).

## You still need to do this before anything above actually runs

1. Create a Supabase project and apply `supabase/migrations/0001`–`0010`
   (see `supabase/migrations/README.md`).
2. Fill in `.env.local` from `.env.example` with your project's URL and
   keys.
3. In Supabase Auth settings, set the Site URL and add
   `<your-url>/auth/callback` as a redirect URL.
4. Add at least one product (via the Supabase table editor, since the
   admin CMS is Phase 9) to see the catalog pages render real data.
