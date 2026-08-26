-- ============================================================================
-- 0006_orders.sql
-- Orders + line items + status history. Rows here are only ever written by
-- the SECURITY DEFINER workflow functions in 0009 — customers and owners
-- never INSERT/UPDATE this table directly, which is what makes "a customer
-- edits another customer's order" and "a fake total from the browser"
-- structurally impossible rather than just discouraged.
-- ============================================================================

create table public.orders (
  id                    uuid primary key default gen_random_uuid(),
  order_number          text not null unique,  -- e.g. SGR-2026-000123
  user_id               uuid not null references public.profiles(id),
  status                order_status not null default 'PENDING_OWNER_APPROVAL',
  address_id            uuid not null references public.addresses(id),

  subtotal              numeric(10, 2) not null,
  shipping_fee          numeric(10, 2) not null default 0,
  discount_total        numeric(10, 2) not null default 0,
  total                 numeric(10, 2) not null,

  reviewed_by           uuid references public.profiles(id),
  rejection_reason      text,
  tracking_number       text,
  carrier               text,

  requested_at          timestamptz not null default now(),
  accepted_at           timestamptz,
  rejected_at           timestamptz,
  payment_submitted_at  timestamptz,
  confirmed_at          timestamptz,
  packed_at             timestamptz,
  shipped_at            timestamptz,
  delivered_at          timestamptz,
  cancelled_at          timestamptz,

  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index orders_user_idx on public.orders(user_id);
create index orders_status_idx on public.orders(status);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- Now that orders exists, add the FK from inventory_transactions and the
-- owner address-visibility policy that referenced it.
alter table public.inventory_transactions
  add constraint inventory_txn_order_fkey
  foreign key (order_id) references public.orders(id);

create policy "addresses_select_owner_via_orders"
  on public.addresses for select
  using (
    public.is_owner()
    and exists (select 1 from public.orders o where o.address_id = addresses.id)
  );

create table public.order_items (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid not null references public.orders(id) on delete cascade,
  product_id          uuid not null references public.products(id),
  variant_id          uuid not null references public.product_variants(id),

  -- Snapshots: what the customer actually bought, frozen at request time,
  -- so a later price/name edit in the catalog never rewrites history.
  product_name_snapshot text not null,
  sku_snapshot           text not null,
  size_snapshot          text,
  color_snapshot         text,
  unit_price             numeric(10, 2) not null,
  quantity               int not null check (quantity > 0),
  line_total             numeric(10, 2) not null
);

create index order_items_order_idx on public.order_items(order_id);

create table public.order_status_history (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  from_status  order_status,
  to_status    order_status not null,
  changed_by   uuid references public.profiles(id),
  note         text,
  created_at   timestamptz not null default now()
);

create index order_status_history_order_idx on public.order_status_history(order_id);

-- ---------------------------------------------------------------------------
-- RLS — SELECT only for customers (their own orders); owners see all.
-- No direct INSERT/UPDATE/DELETE policies for anyone on orders/order_items:
-- every write goes through the workflow functions in 0009, which run as
-- SECURITY DEFINER and re-check the caller's role/ownership internally.
-- ---------------------------------------------------------------------------

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

create policy "orders_select_own"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "orders_select_owner_all"
  on public.orders for select
  using (public.is_owner());

create policy "order_items_select_own"
  on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "order_items_select_owner_all"
  on public.order_items for select
  using (public.is_owner());

create policy "order_status_history_select_own"
  on public.order_status_history for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "order_status_history_select_owner_all"
  on public.order_status_history for select
  using (public.is_owner());
