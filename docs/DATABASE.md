# SAGAR777 — Database (Phase 4)

Supabase Postgres. Migrations live in `supabase/migrations/`, numbered and
applied in order. Every table has RLS enabled — see each migration file for
the exact policies; this doc explains the *why*, not just the *what*.

## ER diagram

```mermaid
erDiagram
  PROFILES ||--o{ ADDRESSES : has
  PROFILES ||--o{ WISHLIST : has
  PROFILES ||--o{ CART_ITEMS : has
  PROFILES ||--o{ ORDERS : places
  PROFILES ||--o{ NOTIFICATIONS : receives

  CATEGORIES ||--o{ PRODUCTS : groups
  PRODUCTS ||--o{ PRODUCT_VARIANTS : has
  PRODUCTS ||--o{ PRODUCT_IMAGES : has
  PRODUCT_VARIANTS ||--o{ PRODUCT_IMAGES : "optionally scoped to"
  PRODUCT_VARIANTS ||--|| INVENTORY : tracks
  PRODUCT_VARIANTS ||--o{ INVENTORY_TRANSACTIONS : moves
  PRODUCT_VARIANTS ||--o{ CART_ITEMS : "added as"
  PRODUCTS ||--o{ WISHLIST : "saved as"

  ADDRESSES ||--o{ ORDERS : "ships to"
  ORDERS ||--o{ ORDER_ITEMS : contains
  ORDERS ||--o{ ORDER_STATUS_HISTORY : logs
  ORDERS ||--o| PAYMENT_REQUESTS : issues
  ORDERS ||--o{ PAYMENT_SUBMISSIONS : receives
  PAYMENT_REQUESTS ||--o{ PAYMENT_SUBMISSIONS : "answered by"
  ORDER_ITEMS }o--|| PRODUCT_VARIANTS : snapshots
  INVENTORY_TRANSACTIONS }o--o| ORDERS : "caused by"
```

## Table purposes

| Table | Purpose |
|---|---|
| `profiles` | One row per `auth.users` row. Holds `role` (`customer`/`owner`) — the sole authorization source of truth. |
| `categories` | Lehengas / Sarees / Suits / Anarkalis / Dupattas taxonomy. Owner-editable. |
| `products` | The catalog item: name, description, fabric, work, MRP, price, flags (featured/new/bestseller/active). Price lives here, nowhere else. |
| `product_variants` | Size × color combination of a product, each with its own SKU. |
| `product_images` | Storage paths for a product (optionally scoped to one variant). |
| `inventory` | `available` / `reserved` / `sold` counters per variant. Never written directly — only through `adjust_inventory()`. |
| `inventory_transactions` | Immutable log of every stock movement, with the order that caused it. |
| `addresses` | Customer's saved shipping addresses. |
| `wishlist` | Customer's saved products. |
| `cart_items` | Customer's in-progress cart (variant + quantity only — no stored price). |
| `orders` | The order header: status, computed totals, timestamps for every state transition, tracking info. |
| `order_items` | Line items with **frozen snapshots** (name, SKU, size, color, price) so later catalog edits never rewrite order history. |
| `order_status_history` | Append-only audit trail of every status change on an order. |
| `payment_requests` | Payment instructions issued when an owner accepts an order (amount, UPI ID). One per order. |
| `payment_submissions` | Customer's UTR submission(s) against a payment request. Status only becomes `VERIFIED` via explicit owner action. |
| `audit_logs` | Every privileged action (`ORDER_ACCEPTED`, `PAYMENT_VERIFIED`, `PRODUCT_ADDED`, ...), who did it, and when. |
| `notifications` | In-app notifications to a customer as their order moves through the state machine. |

No table exists that isn't used by at least one phase-2–11 feature — deliberately avoiding the "just in case" tables the brief warned against.

## The state machine lives in functions, not the frontend

Every write to `orders`, `order_items`, `inventory`, and `payment_*` goes
through one of the functions in `0009_order_workflow_functions.sql`:

| Function | Caller | Transition |
|---|---|---|
| `request_order(items, address_id)` | customer | `—` → `PENDING_OWNER_APPROVAL` (reserves stock) |
| `accept_order(order_id, upi_id)` | owner | `PENDING_OWNER_APPROVAL` → `PAYMENT_PENDING` (creates payment request) |
| `reject_order(order_id, reason)` | owner | `PENDING_OWNER_APPROVAL` → `REJECTED` (releases stock) |
| `submit_payment(order_id, utr, amount, screenshot?)` | customer | `PAYMENT_PENDING`/`PAYMENT_REJECTED` → `PAYMENT_SUBMITTED` |
| `verify_payment(submission_id)` | owner | `PAYMENT_SUBMITTED` → `ORDER_CONFIRMED` (reserved → sold) |
| `reject_payment(submission_id, reason)` | owner | `PAYMENT_SUBMITTED` → `PAYMENT_REJECTED` |
| `mark_order_packed(order_id)` | owner | `ORDER_CONFIRMED` → `PACKED` |
| `mark_order_shipped(order_id, tracking, carrier?)` | owner | `PACKED` → `SHIPPED` |
| `mark_order_delivered(order_id)` | owner | `SHIPPED` → `DELIVERED` |
| `cancel_order(order_id, reason)` | owner (any pre-`ORDER_CONFIRMED` state) or customer (pre-payment only) | any cancellable state → `CANCELLED` (releases stock) |

Each function independently re-checks the caller's role and the order's
*current* status before writing anything — so even a direct `supabase.rpc()`
call from a modified client, or a customer replaying an old request, can't
skip a step, go backward, or act on someone else's order. This is why
`orders`/`order_items` have **no** direct INSERT/UPDATE policy for anyone:
the functions are the only door in, and they're SECURITY DEFINER so they
still work under RLS.

Call these from Next.js server actions or route handlers via
`supabase.rpc('function_name', { ... })` — never expose a raw table write
path to the browser for these four tables.

## Inventory correctness

`adjust_inventory()` takes a row lock (`FOR UPDATE`) on the inventory row
before reading `available`/`reserved`, so two customers requesting the last
unit at the same moment serialize through it — the second one gets a clean
`insufficient stock` error rather than a negative count or a double sale.
This was verified locally: see the testing note below.

## Local verification

These migrations were smoke-tested end-to-end against a scratch Postgres 16
instance (extensions, all 10 files in order, then the full happy-path order
lifecycle plus three adversarial cases: a second customer contending for
the last unit of stock, a customer calling an owner-only function, and a
duplicate payment submission). All behaved as designed. This was a local
syntax/logic check only — run `supabase db push` (or paste these files into
the Supabase SQL editor in order) against your actual project before using
it, and re-verify RLS with the Supabase dashboard's policy tester once real
`auth.users` rows exist.

## What Phase 4 deliberately leaves for later phases

- **Auth wiring** (Phase 5): these migrations assume `auth.users` exists,
  which Supabase provides automatically — no schema changes needed there.
- **Shipping fee / free-shipping threshold**: `request_order()` currently
  hardcodes ₹149 flat / free above ₹2,999 as a placeholder. Replace the two
  constants in that function once the real policy is confirmed (Phase 0,
  section C).
- **`RazorpayPayment`**: `payment_requests.method` already has room for a
  value other than `'MANUAL_UPI'`; the actual gateway integration is Phase
  10+, see `src/lib/payments/`.
