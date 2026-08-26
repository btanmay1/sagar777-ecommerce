-- ============================================================================
-- 0004_inventory.sql
-- Inventory is available/reserved/sold, moved only through
-- inventory_transactions via adjust_inventory() — never a direct UPDATE of
-- the counters from application code. This is what makes "two customers
-- buying the last item" impossible (CLAUDE.md rule 3).
-- ============================================================================

create table public.inventory (
  variant_id  uuid primary key references public.product_variants(id) on delete cascade,
  available   int not null default 0 check (available >= 0),
  reserved    int not null default 0 check (reserved >= 0),
  sold        int not null default 0 check (sold >= 0),
  low_stock_threshold int not null default 3,
  updated_at  timestamptz not null default now()
);

create trigger inventory_set_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

create table public.inventory_transactions (
  id          uuid primary key default gen_random_uuid(),
  variant_id  uuid not null references public.product_variants(id),
  type        inventory_txn_type not null,
  quantity    int not null check (quantity > 0),
  order_id    uuid,  -- FK added in 0006_orders.sql once the orders table exists
  created_by  uuid references public.profiles(id),
  note        text,
  created_at  timestamptz not null default now()
);

create index inventory_txn_variant_idx on public.inventory_transactions(variant_id);
create index inventory_txn_order_idx on public.inventory_transactions(order_id);

-- ---------------------------------------------------------------------------
-- adjust_inventory: the ONLY sanctioned way to move stock between buckets.
-- SECURITY DEFINER so it can be called from within the owner-checked order
-- workflow functions (0009) even though the calling role's RLS wouldn't
-- otherwise allow writing to inventory directly. Every call is logged.
-- Row is locked with FOR UPDATE to make concurrent reservations safe.
-- ---------------------------------------------------------------------------

create or replace function public.adjust_inventory(
  p_variant_id uuid,
  p_type       inventory_txn_type,
  p_quantity   int,
  p_order_id   uuid default null,
  p_created_by uuid default null,
  p_note       text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available int;
  v_reserved  int;
begin
  if p_quantity <= 0 then
    raise exception 'adjust_inventory: quantity must be positive';
  end if;

  -- Lock the row so concurrent requests for the last unit serialize here.
  select available, reserved into v_available, v_reserved
  from public.inventory
  where variant_id = p_variant_id
  for update;

  if not found then
    raise exception 'adjust_inventory: no inventory row for variant %', p_variant_id;
  end if;

  if p_type = 'RESERVE' then
    if v_available < p_quantity then
      raise exception 'adjust_inventory: insufficient stock (have %, need %)', v_available, p_quantity;
    end if;
    update public.inventory
      set available = available - p_quantity, reserved = reserved + p_quantity
      where variant_id = p_variant_id;

  elsif p_type = 'RELEASE' then
    if v_reserved < p_quantity then
      raise exception 'adjust_inventory: cannot release more than reserved (have %, need %)', v_reserved, p_quantity;
    end if;
    update public.inventory
      set reserved = reserved - p_quantity, available = available + p_quantity
      where variant_id = p_variant_id;

  elsif p_type = 'SOLD' then
    if v_reserved < p_quantity then
      raise exception 'adjust_inventory: cannot mark more sold than reserved (have %, need %)', v_reserved, p_quantity;
    end if;
    update public.inventory
      set reserved = reserved - p_quantity, sold = sold + p_quantity
      where variant_id = p_variant_id;

  elsif p_type = 'RESTOCK' then
    update public.inventory
      set available = available + p_quantity
      where variant_id = p_variant_id;

  elsif p_type = 'ADJUSTMENT' then
    -- Owner-entered correction; note should always explain why.
    update public.inventory
      set available = greatest(0, available + p_quantity)
      where variant_id = p_variant_id;
  end if;

  insert into public.inventory_transactions (variant_id, type, quantity, order_id, created_by, note)
  values (p_variant_id, p_type, p_quantity, p_order_id, p_created_by, p_note);
end;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.inventory enable row level security;
alter table public.inventory_transactions enable row level security;

-- Stock STATUS (in stock / low / out) needs to be publicly visible on the
-- storefront, so SELECT is open. Only adjust_inventory() (security definer)
-- can ever write to these tables — there is no direct write policy for
-- anyone, owner included, which keeps every stock movement logged.
create policy "inventory_select_public"
  on public.inventory for select
  to anon, authenticated
  using (true);

create policy "inventory_txn_select_owner"
  on public.inventory_transactions for select
  using (public.is_owner());
