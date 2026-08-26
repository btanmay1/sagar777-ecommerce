-- ============================================================================
-- 0005_customer_data.sql
-- Per-customer data: saved addresses, wishlist, cart. Strictly own-row-only.
-- ============================================================================

create table public.addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  full_name   text not null,
  phone       text not null,
  line1       text not null,
  line2       text,
  city        text not null,
  state       text not null,
  pincode     text not null,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);

create index addresses_user_idx on public.addresses(user_id);

create table public.wishlist (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, product_id)
);

create table public.cart_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  variant_id  uuid not null references public.product_variants(id) on delete cascade,
  quantity    int not null default 1 check (quantity > 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, variant_id)
);

create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS — own rows only. Cart price is never stored here: totals are always
-- recomputed from products/product_variants at checkout time, so a stale
-- or tampered cart row can never carry a wrong price into an order.
-- ---------------------------------------------------------------------------

alter table public.addresses enable row level security;
alter table public.wishlist enable row level security;
alter table public.cart_items enable row level security;

create policy "addresses_owner_self"
  on public.addresses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Note: a second SELECT policy — "addresses_select_owner_via_orders",
-- letting an owner see the shipping address attached to an order — is
-- added in 0006_orders.sql once the orders table exists.

create policy "wishlist_owner_self"
  on public.wishlist for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "cart_items_owner_self"
  on public.cart_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
