# SAGAR777 — project memory

Premium Indian women's ethnic-wear e-commerce site for M/S Sagar Sarees
(Meerut, UP). Read this file in full before making changes.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind v4 + hand-rolled shadcn-style
components (see `components.json`) + Supabase (Postgres, Auth, Storage) +
Vercel. No other frameworks. No CSS-in-JS.

## Architecture rules — non-negotiable

1. **Two roles only**: `customer` and `owner`, stored on `profiles.role`.
   No staff tiers — all 4–5 owner accounts have identical full access.
2. **Every price, discount, and total is computed server-side from the
   database.** Never trust a price, quantity, or total sent from the
   client. Client-submitted values are inputs to look up, not values to
   use directly.
3. **Inventory is `available` / `reserved` / `sold`**, moved only through
   `inventory_transactions` rows — never a direct counter edit. Order
   request reserves stock; owner reject or payment reject releases it;
   payment verified converts reserved → sold.
4. **Order status only moves forward through the defined state machine**:
   `PENDING_OWNER_APPROVAL → REJECTED` or `PAYMENT_PENDING →
   PAYMENT_SUBMITTED → PAYMENT_REJECTED` or `ORDER_CONFIRMED → PACKED →
   SHIPPED → DELIVERED`, with `CANCELLED` available from earlier states.
   Validate transitions server-side; never let the UI imply a status that
   the database doesn't also enforce.
5. **UTR is never auto-trusted.** A payment submission only becomes
   `ORDER_CONFIRMED` after a human owner clicks Verify.
6. **RLS is necessary but not sufficient — function-level GRANT/REVOKE and
   column-level privileges are equally load-bearing.** Every table has
   RLS and customers can only touch their own rows, but Phase 6.5 found
   and fixed a real privilege-escalation path that RLS alone did nothing
   to prevent: `SECURITY DEFINER` functions are directly callable via
   `supabase.rpc(...)` unless `EXECUTE` is explicitly revoked (Postgres
   grants it to `PUBLIC` by default), and column-level `REVOKE` cannot
   narrow a pre-existing table-level `GRANT` — narrowing requires
   revoking the table-level grant entirely and re-granting only the safe
   columns. See migration `0011_security_hardening.sql` and its writeup
   for the exact exploit that was possible before this fix. Owner-only
   writes (price, stock, order approval, payment verification) are now
   blocked at the database level even if called directly — verified by
   actually attempting the attacks against a real Postgres instance
   running all 11 migrations, not just by reading the policies.
7. **Secrets**: `SUPABASE_SERVICE_ROLE_KEY` is read only in
   `src/lib/supabase/server.ts`, never in a client component, never in
   anything under `"use client"`. Anything that uses it must re-verify
   the caller is an authenticated owner before writing.
8. **Payments go through the `PaymentService` abstraction** (to be added
   in `src/lib/payments/`) with `ManualUPIPayment` as the only
   implementation for now. Order/checkout code calls the interface, never
   `ManualUPIPayment` directly, so a gateway can be added later without
   touching checkout.

## Design system

- Tokens live in `src/app/globals.css` under `:root` / `@theme inline`.
  Palette: wine (primary), gold (accent, used sparingly), shell (ivory
  ground), ink (text), emerald (secondary signature accent). Do not add
  new colors without updating this file — no inline hex outside tokens.
- Fonts: `Fraunces` (display/serif, headings only) + `Inter` (body). Use
  via `font-[family-name:var(--font-display)]`.
- Avoid the generic "AI luxury" defaults: no cream-plus-terracotta, no
  near-black-plus-neon, no broadsheet hairline grid unless deliberately
  chosen. See `/mnt/skills/public/frontend-design/SKILL.md` equivalent
  guidance if regenerating design work.
- Signature element: `.sagar-divider` (thin double gold rule, referencing
  a saree border) — use sparingly between major sections only, never as
  decoration.
- Motion: hover states, page-load hero, cart/wishlist confirmations only.
  No ambient or decorative animation. Respect `prefers-reduced-motion`
  (already handled globally in `globals.css`).
- Test every layout at 375px width before considering it done.

## Folder structure

```
src/proxy.ts        session refresh + route protection (Next 16 middleware)
src/app/            routes (App Router)
src/app/(auth)/     login, signup, forgot/reset password (route group)
src/app/account/    customer dashboard (auth-gated layout)
src/app/admin/      owner console (role-gated layout)
src/components/ui/  primitives (button, badge, input, label, ...) — shadcn-style
src/components/layout/    navbar, footer, hero, homepage sections
src/components/product/   product card, gallery, filters
src/components/cart/      cart drawer, line items
src/components/account/   customer dashboard pieces
src/lib/supabase/   client.ts (browser), server.ts (server + service role),
                     middleware.ts (session refresh + route gate used by proxy.ts)
src/lib/validation/ zod schemas (auth.ts)
src/lib/payments/   PaymentService interface + ManualUpiPayment
src/lib/            utils.ts (cn, formatINR), demo-products.ts
supabase/migrations/  SQL migrations, 0001-0010, apply in order
docs/DATABASE.md    ER diagram + table/function reference
```

## Demo data

`src/lib/demo-products.ts` holds clearly-labeled demo products for design
review only. Never treat this as production data. Real products come from
the admin dashboard (Phase 9) backed by the `products` table.

## Current status

Phase 2 (project init), Phase 3 (design system), Phase 4 (database),
Phase 5 (Supabase Auth), Phase 6 (product catalog), and **Phase 6.5
(security hardening)** are done.

Phase 6.5 delivered `supabase/migrations/0011_security_hardening.sql` —
a security/architecture audit of everything built so far, tested against
a real local Postgres instance (not just read through), which found and
fixed:

- **CRITICAL — privilege escalation to owner.** Any authenticated
  customer could run `update profiles set role = 'owner' where id =
  auth.uid()` and it would succeed. Migration 0002's column-level
  `revoke update (role) ... from authenticated` looked correct but does
  nothing in Postgres when a table-level `UPDATE` grant already exists
  (which Supabase sets up by default, before any project migration
  runs) — column-level REVOKE cannot narrow a table-level GRANT. Fixed
  by revoking `UPDATE` on `profiles` at the table level entirely and
  re-granting it only for `full_name, phone`.
- **CRITICAL — `adjust_inventory()` and `log_audit_event()` were directly
  callable by any authenticated user.** Both are `SECURITY DEFINER` with
  no internal caller-role check, and no migration had ever revoked
  `EXECUTE` on them (Postgres grants it to `PUBLIC` by default). A
  customer could reserve/release/mark-sold stock outside any real order —
  including releasing or consuming another customer's legitimate
  in-flight reservation, since `reserved` is a single shared counter per
  variant — or inject forged rows into `audit_logs`. Fixed by revoking
  `EXECUTE` from `anon`/`authenticated` on both, plus `generate_order_number`,
  `handle_new_user`, `set_updated_at`, and explicitly allowlisting the 11
  functions the browser is meant to call via `supabase.rpc(...)`
  (each of which already re-verifies the caller's role internally).
- **HIGH — no reservation expiry**, despite `payment_requests.expires_at`
  existing in the schema and never being populated. An abandoned order
  request held stock reserved forever. Fixed: `orders.reservation_expires_at`
  is now set by `request_order()` (48h owner-review window) and refreshed
  by `accept_order()` (24h payment window); a new `expire_stale_reservations()`
  function (owner-only, self-checked) releases inventory and cancels any
  order past that timestamp. **Not yet scheduled** — see "Remaining
  issues" below.
- **HIGH — `ADJUSTMENT` inventory corrections could only ever be
  positive**, contradicting the documented intent (owners need to record
  write-offs — damaged stock, miscounts). The table's `quantity > 0`
  check made a negative correction structurally impossible. Fixed:
  constraint relaxed to `quantity <> 0`; `adjust_inventory()` now allows
  a signed delta for `ADJUSTMENT` only, and raises an exception instead
  of silently clamping to zero if a decrease would take `available`
  negative (previously `greatest(0, ...)` could have silently desynced
  the ledger from the real balance).

Every fix above was verified by actually attempting the exploit against
a real Postgres 16 instance running all 11 migrations with Supabase-
equivalent role/grant setup — not just by reading the SQL. The full
attack battery (self-promotion, direct RPC calls to every privileged
function, direct table writes to `products`/`inventory`/`orders`/
`audit_logs`) is blocked; the legitimate end-to-end flow (request →
accept → pay → verify → pack → ship → deliver) was re-run afterward and
still works correctly, including the audit trail and reservation-expiry
release.

**Remaining issues, not fixed this pass** (see the full Phase 6.5
writeup for reasoning): `expire_stale_reservations()` exists but isn't
scheduled anywhere yet — needs a Phase 9 admin "release expired
reservations" button, or `pg_cron` (free on Supabase), or an external
cron hitting an admin API route. Wishlist UI is still local `useState`
despite a real `wishlist` table existing (migration 0005). `submit_payment`
doesn't flag a submitted amount that doesn't match the expected total
(owner catches this manually today, per the "never auto-trust UTR" rule,
but a mismatch warning would help). Product variant selector can let a
customer pick a size+color combination that doesn't exist as a real
variant (UX only, doesn't crash). `audit_logs.ip_address`/`user_agent`
columns exist but nothing populates them yet.

**Recommended next phase**: Phase 9 (owner admin dashboard) should come
before Phase 7/8 now, specifically so `expire_stale_reservations()` has
a real trigger — either a manual button or a scheduled job — before
customer-facing cart/checkout goes live and reservations start
accumulating for real.

Phase 4 delivered `supabase/migrations/0001`–`0010`: full schema (profiles,
catalog, inventory, addresses/wishlist/cart, orders, payments, audit log,
notifications), RLS on every table, and the order/payment state machine as
ten SECURITY DEFINER Postgres functions (`request_order`, `accept_order`,
`reject_order`, `submit_payment`, `verify_payment`, `reject_payment`,
`mark_order_packed`, `mark_order_shipped`, `mark_order_delivered`,
`cancel_order`) — see `docs/DATABASE.md` for the ER diagram and full
function reference. These were smoke-tested end-to-end against a scratch
Postgres instance, including the "two customers, one unit of stock left"
race condition and role-check bypass attempts.

`src/lib/payments/` now has the `PaymentService` interface and its only
implementation, `ManualUpiPayment` — a future `RazorpayPayment` slots in
beside it without touching checkout code.

**Not yet migrated to your actual Supabase project** — these files exist in
the repo but need `supabase db push` (or manual SQL editor run) against a
real project, plus manually promoting the first owner account. See
`supabase/migrations/README.md`.

Phase 5 delivered:

- `src/proxy.ts` (Next.js 16's `middleware.ts` replacement — same
  convention, new filename) + `src/lib/supabase/middleware.ts` —
  refreshes the Supabase session cookie on every request and redirects
  unauthenticated requests to `/account/*` or `/checkout/*` to
  `/login?next=...`; redirects non-owners away from `/admin/*`. This is a
  UX gate only.
- `src/app/(auth)/` route group — `/login`, `/signup`, `/forgot-password`,
  `/reset-password`, all client forms (`useActionState`) calling server
  actions in `src/app/(auth)/actions.ts`. Zod validation lives in
  `src/lib/validation/auth.ts`.
- `signUpAction` never inserts into `profiles` directly — the
  `handle_new_user` trigger (migration 0002) is the only thing that creates
  a profile row, and it always defaults `role = 'customer'`. There is no
  code path, client or server, that can request the `owner` role at signup.
- `src/app/auth/callback/route.ts` exchanges the Supabase email-link /
  OAuth `code` for a session — used by signup verification, password
  reset, and (later) Google OAuth without any new code.
- `src/app/account/layout.tsx` re-verifies the session server-side
  (defense in depth beyond middleware) and renders the customer dashboard
  shell (Overview / My Orders / Wishlist / Saved Addresses / Account
  Security) with placeholder panels for sections that land in Phase 6–8.
  Account Security has a working change-password form today.
- `src/app/admin/layout.tsx` re-verifies `profiles.role = 'owner'`
  server-side and renders the owner console shell. Overview is a stub —
  real widgets land in Phase 9, backed by the Phase 4 tables/functions.
- Added `Input` and `Label` primitives to `src/components/ui/`, matching
  the existing hand-rolled shadcn style.
- Login is NOT required to browse, search, view products, or use
  wishlist/cart (per spec §8) — only `/account/*` and `/checkout/*` are
  gated, which is what enforces "login required before placing an order"
  once checkout exists.

**Not yet done, needed before Phase 5 is live in production**: apply
migrations 0001–0010 to your real Supabase project (see
`supabase/migrations/README.md`), set `Site URL` and the
`/auth/callback` redirect URL in Supabase Auth settings, and fill in
`.env.local` from `.env.example`. Email templates (confirmation, reset)
are Supabase's defaults — rebrand them in the Supabase dashboard
(Auth → Email Templates) before launch.

Next up per the roadmap: Phase 6 (product catalog pages backed by the
real `products`/`product_variants`/`categories` tables instead of
`demo-products.ts`), then Phase 7 (customer dashboard wired to real
addresses/orders), Phase 8 (cart + order request flow).

Phase 6 delivered:

- `src/lib/catalog/types.ts` + `src/lib/catalog/queries.ts` — the only
  place that talks to `products`/`product_variants`/`product_images`/
  `categories`/`inventory`. Everything else imports the normalized
  `CatalogProduct`/`CatalogCategory` shape, never a raw Supabase row.
  Stock status (`in_stock`/`low_stock`/`out_of_stock`) is computed from
  `inventory.available` vs `low_stock_threshold` server-side — no
  component re-derives it.
- `/collections` — index of all active categories.
- `/collections/[slug]` — category listing with sort (newest/price/
  bestselling), price/size/color filters driven by URL search params
  (shareable, back-button-safe), and two virtual collections
  (`new-arrivals`, `sale`) that filter the full catalog instead of
  joining on `category_id`.
- `/products/[slug]` — gallery, size/color selection, live stock badge
  per selected variant, fabric/work/SKU/delivery-estimate table,
  description, care instructions, and related products from the same
  category. SEO: per-product `<title>`/description + canonical URL.
- `/search` — search by name/SKU/fabric/work via `ilike`, wired to the
  navbar search icon.
- The "Request This Style" CTA on the product page checks
  `supabase.auth.getUser()` server-side: signed-out visitors see
  "Sign In to Order" linking to `/login?next=/products/[slug]`, signed-in
  visitors see a (currently disabled, Phase 8 wires it up) "Request This
  Style" button — browsing itself never requires login, per spec §8.
- `ProductCard` was decoupled from `DemoProduct` into a generic
  `ProductCardData` shape so the homepage's demo sections and the real
  catalog pages share one component without an adapter.
- Every catalog page renders a clear empty state (not demo data) when
  the real `products` table has no rows yet — demo products are never
  silently substituted for real ones, per project rule.

**Known pre-existing inconsistency to fix in a later pass**: the navbar
and homepage category showcase list "Gowns" and omit "Dupattas", but the
seeded `categories` table (migration 0010) has `lehengas, sarees, suits,
anarkalis, dupattas` — matching the original spec, not the earlier
homepage copy. `/collections/gowns` will correctly render empty rather
than error, but the navbar/homepage should be updated to match the real
taxonomy before launch.

**Still can't be smoke-tested against real data** until migrations
0001–0010 are applied to your Supabase project and `.env.local` is
filled in — see `supabase/migrations/README.md`. Once that's done, add a
product via SQL or the Supabase dashboard table editor to verify the
catalog pages end-to-end before Phase 9 (admin product CMS) exists.

Next up per the roadmap: Phase 7 (customer dashboard wired to real
addresses/orders — the Saved Addresses placeholder becomes real CRUD),
then Phase 8 (cart + order request flow, which is what finally makes
"Request This Style" do something).

---

## Delivered since the above was written

The three sections below were built in parallel and merged into this
codebase together. Each documents what it added; nothing here weakens
RLS, reads `SUPABASE_SERVICE_ROLE_KEY` outside `src/lib/supabase/server.ts`,
or bypasses a `*_write_owner` policy — every mutation still goes through
either an owner-checked RLS policy or a `SECURITY DEFINER` function that
re-verifies `is_owner()` itself, per this file's Rule 6.

### Phase 7/8 delivered (real cart, wishlist, addresses)

- `src/app/actions/{cart,wishlist,addresses}.ts` — server actions for the
  customer-facing flows, each re-checking `auth.getUser()` and scoping every
  query to `.eq("user_id", user.id)` rather than trusting a client-supplied
  id. Wishlist toggling is a small optimistic hook
  (`src/lib/hooks/use-wishlist-toggle.ts`) used from `ProductCard` across
  every collection/homepage grid, not just the wishlist page itself.
- `src/lib/account/{queries,types}.ts` — normalized reads for the account
  section, same "one file maps raw Supabase rows into app types" pattern as
  `src/lib/catalog/`.
- `/cart`, `/account/wishlist`, `/account/addresses` — real pages with
  `loading.tsx` states, replacing the earlier "Coming Soon" placeholders.
  `src/components/account/coming-soon-panel.tsx` is now only used for
  sections genuinely not built yet (e.g. order tracking detail), and grew an
  order-status timeline for that page.
- `src/lib/validation/address.ts` — Indian address/PIN-code validation for
  the address form.

### Phase 9a delivered (owner product CMS — `/admin/products`)

- `supabase/migrations/0012_admin_product_management.sql` — adds
  `occasion`, `meta_title`, `meta_description` to `products`, plus six
  owner-checked RPCs (`admin_log_event`, `admin_create_variant`,
  `admin_adjust_stock`, `admin_delete_variant`, `admin_delete_product`,
  `admin_duplicate_product`). These exist because `inventory` and
  `audit_logs` have no direct write policy for anyone — only a function can
  touch them, matching the "functions are the only door in" rule already
  used for orders/payments.
- `src/lib/admin/products/{types,queries,actions,auth}.ts` — admin reads
  run under the owner's own session (never the service-role client); RLS's
  `is_active OR is_owner()` policies are what let an owner see inactive/
  draft products a shopper can't.
- `/admin/products` (search, category/status/stock filters, sort,
  pagination, Edit/Duplicate/Archive/Delete with confirmation dialogs),
  `/admin/products/new`, `/admin/products/[id]` (product form + variants
  manager with per-variant stock adjuster + images manager with upload/
  reorder/set-primary against Supabase Storage).
- Deleting a product/variant with real order history fails with a plain
  "archive instead" message rather than a raw FK exception, since
  `order_items` intentionally doesn't cascade away.

### Phase 9b delivered (owner operations console — inventory, orders, payments, real dashboard)

- `src/lib/admin/operations/{queries,types}.ts` — the equivalent
  normalized-read layer for orders/inventory/payments, same
  RLS-scoped-client rule as above.
- `src/app/admin/actions.ts` — every mutation wraps an existing Phase 4/6.5
  workflow RPC (`accept_order`, `reject_order`, `verify_payment`,
  `reject_payment`, `mark_order_packed/shipped/delivered`, `cancel_order`,
  `expire_stale_reservations`) plus one new one,
  `owner_adjust_stock` (`supabase/migrations/0013_admin_operations.sql`,
  renumbered from this phase's original `0012` once merged alongside Phase
  9a's own `0012` file). `adjust_inventory()` itself stays EXECUTE-revoked
  from `authenticated`; `owner_adjust_stock` is the owner-checked entry
  point the Inventory screen's Add/Remove/Adjust actions call instead.
- `/admin/inventory` (Add/Remove/Adjust Stock per variant),
  `/admin/orders` + `/admin/orders/[id]` (status-filtered list, line items,
  status history, the correct action buttons for whatever state an order
  is actually in), `/admin/payments` (manual UPI review queue, payment
  proof served only via a 60-second signed URL, never a public link).
- `/admin` — the real dashboard (pending/payment-pending/confirmed counts,
  revenue, low-stock count, recent orders), replacing the earlier stub, plus
  a manual "Release expired reservations" button wired to
  `expire_stale_reservations()`.

**Still open**: `/admin/analytics` is still a stub nav link with no page
behind it. `expire_stale_reservations()` is still manually triggered, not
on a schedule. No products have been created yet — the catalog is empty
until an owner adds the first ones through `/admin/products`, which is now
live.

