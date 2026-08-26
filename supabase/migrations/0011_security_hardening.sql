-- ============================================================================
-- 0011_security_hardening.sql
-- Phase 6.5 hardening pass. Fixes CRITICAL and HIGH findings only:
--
--   C1  adjust_inventory() was directly callable by any authenticated user
--       (SECURITY DEFINER, no REVOKE ever issued on it) — could reserve/
--       release/mark-sold stock outside any real order, corrupt a real
--       customer's in-flight reservation, or forge audit attribution via
--       the caller-supplied p_created_by parameter.
--   C2  log_audit_event() had the same gap — any authenticated user could
--       inject arbitrary rows into audit_logs.
--   H1  No reservation expiry existed, despite payment_requests.expires_at
--       being defined in the schema — accept_order() never populated it,
--       so an unpaid order held stock reserved indefinitely.
--   H2  ADJUSTMENT inventory corrections could only ever be positive,
--       contradicting the documented design intent (owners need to record
--       write-offs — damaged stock, miscounts — which are negative).
--   H3  The ADJUSTMENT branch silently clamped a would-be-negative result
--       to 0 instead of raising, which could desync the ledger from the
--       real balance once negative corrections are allowed.
--
-- Nothing else in this migration touches unrelated behavior.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Fix 1 (C1, C2): lock down EXECUTE on every internal-only SECURITY DEFINER
-- function so it can no longer be invoked directly via supabase.rpc(...).
--
-- Why this is safe for the *legitimate* call sites: when code inside a
-- SECURITY DEFINER function calls another function (e.g. request_order()
-- calling adjust_inventory()), that nested call executes under the
-- privileges of the outer function's OWNER, not the original caller's role.
-- Revoking EXECUTE from anon/authenticated only blocks a role from calling
-- these functions directly over PostgREST — it does not affect calls made
-- from inside request_order(), accept_order(), verify_payment(), etc.
-- ---------------------------------------------------------------------------

revoke execute on function public.adjust_inventory(uuid, inventory_txn_type, int, uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.log_audit_event(text, text, uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.generate_order_number() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke usage, select on sequence public.order_number_seq from public, anon, authenticated;

comment on function public.adjust_inventory(uuid, inventory_txn_type, int, uuid, uuid, text) is
  'Internal only — EXECUTE revoked from anon/authenticated in 0011. Called exclusively from other SECURITY DEFINER order-workflow functions, which run under the function owner''s privileges regardless of this revoke.';
comment on function public.log_audit_event(text, text, uuid, jsonb) is
  'Internal only — EXECUTE revoked from anon/authenticated in 0011. Same reasoning as adjust_inventory().';

-- Explicit allowlist for the functions the browser IS meant to call via
-- supabase.rpc(...). Each one already re-verifies the caller's identity/
-- role in its own body (see 0009) — this grant is what actually lets that
-- check run at all for a non-superuser caller; it is not a substitute for
-- the internal check, both layers matter.
grant execute on function public.is_owner() to anon, authenticated;
grant execute on function public.request_order(jsonb, uuid) to authenticated;
grant execute on function public.submit_payment(uuid, text, numeric, text) to authenticated;
grant execute on function public.cancel_order(uuid, text) to authenticated;
grant execute on function public.accept_order(uuid, text) to authenticated;
grant execute on function public.reject_order(uuid, text) to authenticated;
grant execute on function public.verify_payment(uuid) to authenticated;
grant execute on function public.reject_payment(uuid, text) to authenticated;
grant execute on function public.mark_order_packed(uuid) to authenticated;
grant execute on function public.mark_order_shipped(uuid, text, text) to authenticated;
grant execute on function public.mark_order_delivered(uuid) to authenticated;

-- Secure-by-default going forward: any function created in a future
-- migration without an explicit GRANT is not callable by anon/authenticated
-- until someone deliberately opens it up. Future migrations that add a new
-- customer- or owner-facing RPC MUST add a matching GRANT EXECUTE, or
-- supabase.rpc(...) will fail with "permission denied for function".
alter default privileges in schema public revoke execute on functions from public;

-- ---------------------------------------------------------------------------
-- Fix 0 (newly found while testing this migration — see writeup): the
-- `revoke update (role) on public.profiles from authenticated` in
-- migration 0002 does NOT work. Column-level REVOKE cannot narrow a
-- table-level GRANT — they are independent ACL entries, and Supabase
-- grants full table-level UPDATE to `authenticated` on every table by
-- default (via project-level default privileges, applied before any of
-- our own migrations run). The table-level grant wins regardless of the
-- column-level revoke, which means — confirmed by directly exploiting a
-- local copy of this exact schema — any authenticated customer can run
-- `update public.profiles set role = 'owner' where id = auth.uid()` and
-- it succeeds. This is the single most severe finding in this pass: full
-- privilege escalation to owner via one UPDATE statement.
--
-- The correct pattern is to revoke UPDATE at the table level entirely,
-- then re-grant it only for the specific columns a user should be able
-- to change themselves.
-- ---------------------------------------------------------------------------

revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

comment on table public.profiles is
  'One row per authenticated user. role is the sole authorization source of truth. UPDATE is granted column-by-column (full_name, phone only) in 0011 — table-level UPDATE is fully revoked from authenticated, since column-level REVOKE alone cannot narrow a pre-existing table-level GRANT.';

-- ---------------------------------------------------------------------------
-- Fix 2 (H2, H3): allow ADJUSTMENT to move stock in either direction, and
-- raise instead of silently clamping if a negative correction would take
-- available below zero.
-- ---------------------------------------------------------------------------

alter table public.inventory_transactions
  drop constraint inventory_transactions_quantity_check;

alter table public.inventory_transactions
  add constraint inventory_transactions_quantity_check check (quantity <> 0);

comment on column public.inventory_transactions.quantity is
  'Signed for ADJUSTMENT (owner write-offs/corrections, either direction). Always positive for every other type — enforced in adjust_inventory(), not here, since the valid sign depends on type.';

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
  if p_quantity = 0 then
    raise exception 'adjust_inventory: quantity must not be zero';
  end if;

  if p_type <> 'ADJUSTMENT' and p_quantity < 0 then
    raise exception 'adjust_inventory: quantity must be positive for type %', p_type;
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
    -- Owner-entered correction; note should always explain why. Now
    -- genuinely signed: a negative p_quantity is a write-off/decrease, a
    -- positive one is a top-up. Raises rather than clamping, so the ledger
    -- (inventory_transactions) never disagrees with the real balance.
    if v_available + p_quantity < 0 then
      raise exception 'adjust_inventory: adjustment would take available below zero (have %, adjustment %)', v_available, p_quantity;
    end if;
    update public.inventory
      set available = available + p_quantity
      where variant_id = p_variant_id;
  end if;

  insert into public.inventory_transactions (variant_id, type, quantity, order_id, created_by, note)
  values (p_variant_id, p_type, p_quantity, p_order_id, p_created_by, p_note);
end;
$$;

-- ---------------------------------------------------------------------------
-- Fix 3 (H1): reservation expiry architecture.
--
-- Adds the column, populates it at the two points stock gets reserved
-- (request + accept), and adds the release function. Actually SCHEDULING
-- expire_stale_reservations() to run periodically (pg_cron, or an external
-- cron hitting an admin route) is an operational/Phase 9 task, not done in
-- this migration — see CLAUDE.md for the follow-up note. This migration
-- only ships the mechanism, which is what "architecture" was asked for.
-- ---------------------------------------------------------------------------

alter table public.orders
  add column reservation_expires_at timestamptz;

create index orders_reservation_expiry_idx
  on public.orders(reservation_expires_at)
  where status in ('PENDING_OWNER_APPROVAL', 'PAYMENT_PENDING');

comment on column public.orders.reservation_expires_at is
  'Set by request_order() (owner-review window) and refreshed by accept_order() (payment window). expire_stale_reservations() releases reserved stock and cancels any order past this timestamp still in PENDING_OWNER_APPROVAL or PAYMENT_PENDING.';

create or replace function public.request_order(
  p_items      jsonb,
  p_address_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id      uuid := auth.uid();
  v_item         jsonb;
  v_variant_id   uuid;
  v_quantity     int;
  v_product_id   uuid;
  v_unit_price   numeric(10,2);
  v_name         text;
  v_sku          text;
  v_size         text;
  v_color        text;
  v_subtotal     numeric(10,2) := 0;
  v_shipping     numeric(10,2);
  v_total        numeric(10,2);
  v_order_id     uuid;
  c_free_shipping_threshold constant numeric := 2999;
  c_flat_shipping_fee       constant numeric := 149;
  -- How long an order request waits for owner review before its
  -- reservation is eligible for release by expire_stale_reservations().
  c_owner_review_window constant interval := interval '48 hours';
begin
  if v_user_id is null then
    raise exception 'request_order: must be authenticated';
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'request_order: at least one item is required';
  end if;

  if not exists (select 1 from public.addresses where id = p_address_id and user_id = v_user_id) then
    raise exception 'request_order: address does not belong to the requesting customer';
  end if;

  v_order_id := gen_random_uuid();

  -- Pass 1: validate + total, from the database, ignoring any price the
  -- client might have sent alongside variant_id/quantity (there isn't one —
  -- p_items only carries variant_id + quantity by contract).
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant_id := (v_item ->> 'variant_id')::uuid;
    v_quantity   := (v_item ->> 'quantity')::int;

    if v_quantity is null or v_quantity <= 0 then
      raise exception 'request_order: invalid quantity for variant %', v_variant_id;
    end if;

    select p.id, p.price, p.name, pv.sku, pv.size, pv.color
      into v_product_id, v_unit_price, v_name, v_sku, v_size, v_color
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = v_variant_id and pv.is_active and p.is_active;

    if not found then
      raise exception 'request_order: variant % is not available', v_variant_id;
    end if;

    v_subtotal := v_subtotal + (v_unit_price * v_quantity);
  end loop;

  v_shipping := case when v_subtotal >= c_free_shipping_threshold then 0 else c_flat_shipping_fee end;
  v_total := v_subtotal + v_shipping;

  insert into public.orders
    (id, order_number, user_id, status, address_id, subtotal, shipping_fee, discount_total, total, reservation_expires_at)
  values
    (v_order_id, public.generate_order_number(), v_user_id, 'PENDING_OWNER_APPROVAL', p_address_id, v_subtotal, v_shipping, 0, v_total, now() + c_owner_review_window);

  -- Pass 2: insert line-item snapshots and reserve stock, item by item.
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant_id := (v_item ->> 'variant_id')::uuid;
    v_quantity   := (v_item ->> 'quantity')::int;

    select p.id, p.price, p.name, pv.sku, pv.size, pv.color
      into v_product_id, v_unit_price, v_name, v_sku, v_size, v_color
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = v_variant_id;

    insert into public.order_items
      (order_id, product_id, variant_id, product_name_snapshot, sku_snapshot, size_snapshot, color_snapshot, unit_price, quantity, line_total)
    values
      (v_order_id, v_product_id, v_variant_id, v_name, v_sku, v_size, v_color, v_unit_price, v_quantity, v_unit_price * v_quantity);

    -- Raises and rolls back the whole request if stock is insufficient —
    -- the customer sees "out of stock", not a partially-created order.
    perform public.adjust_inventory(v_variant_id, 'RESERVE', v_quantity, v_order_id, v_user_id, 'Reserved on order request');
  end loop;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by, note)
  values (v_order_id, null, 'PENDING_OWNER_APPROVAL', v_user_id, 'Order requested by customer');

  perform public.log_audit_event('ORDER_REQUESTED', 'order', v_order_id, jsonb_build_object('total', v_total));

  return v_order_id;
end;
$$;

create or replace function public.accept_order(
  p_order_id uuid,
  p_upi_id   text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid := auth.uid();
  v_total    numeric(10,2);
  v_status   order_status;
  -- How long the customer has to pay once accepted, before the
  -- reservation is eligible for release by expire_stale_reservations().
  c_payment_window constant interval := interval '24 hours';
  v_expires  timestamptz;
begin
  if not public.is_owner() then
    raise exception 'accept_order: only an owner may accept an order request';
  end if;

  select status, total into v_status, v_total from public.orders where id = p_order_id for update;

  if not found then
    raise exception 'accept_order: order % not found', p_order_id;
  end if;

  if v_status <> 'PENDING_OWNER_APPROVAL' then
    raise exception 'accept_order: order is in status %, expected PENDING_OWNER_APPROVAL', v_status;
  end if;

  v_expires := now() + c_payment_window;

  update public.orders
    set status = 'PAYMENT_PENDING', accepted_at = now(), reviewed_by = v_owner_id, reservation_expires_at = v_expires
    where id = p_order_id;

  insert into public.payment_requests (order_id, amount, upi_id, expires_at)
  values (p_order_id, v_total, p_upi_id, v_expires);

  insert into public.order_status_history (order_id, from_status, to_status, changed_by)
  values (p_order_id, 'PENDING_OWNER_APPROVAL', 'PAYMENT_PENDING', v_owner_id);

  insert into public.notifications (user_id, type, title, body, link)
  select user_id, 'ORDER_ACCEPTED', 'Order request accepted',
         'Please complete payment to confirm order ' || order_number || '.',
         '/account/orders/' || id
  from public.orders where id = p_order_id;

  perform public.log_audit_event('ORDER_ACCEPTED', 'order', p_order_id, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- expire_stale_reservations: owner-only (self-checked, same pattern as
-- every other workflow function). Releases inventory and cancels any order
-- still in PENDING_OWNER_APPROVAL or PAYMENT_PENDING past its
-- reservation_expires_at. Returns the number of orders expired.
--
-- Not scheduled by this migration — call it from the admin dashboard (a
-- manual "Release expired reservations" action, Phase 9) or wire up
-- pg_cron / an external cron hitting an admin route once that surface
-- exists. See CLAUDE.md.
-- ---------------------------------------------------------------------------

create or replace function public.expire_stale_reservations()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_id uuid := auth.uid();
  v_order     record;
  v_item      record;
  v_count     int := 0;
begin
  if not public.is_owner() then
    raise exception 'expire_stale_reservations: owner only';
  end if;

  for v_order in
    select id, status
    from public.orders
    where status in ('PENDING_OWNER_APPROVAL', 'PAYMENT_PENDING')
      and reservation_expires_at is not null
      and reservation_expires_at < now()
    for update skip locked
  loop
    for v_item in select variant_id, quantity from public.order_items where order_id = v_order.id
    loop
      perform public.adjust_inventory(v_item.variant_id, 'RELEASE', v_item.quantity, v_order.id, v_caller_id, 'Released — reservation window expired');
    end loop;

    update public.orders set status = 'CANCELLED', cancelled_at = now() where id = v_order.id;

    insert into public.order_status_history (order_id, from_status, to_status, changed_by, note)
    values (v_order.id, v_order.status, 'CANCELLED', v_caller_id, 'Reservation window expired');

    insert into public.notifications (user_id, type, title, body, link)
    select user_id, 'ORDER_CANCELLED', 'Order cancelled — reservation expired',
           'This order request expired before it was completed. Feel free to request it again.',
           '/account/orders/' || id
    from public.orders where id = v_order.id;

    perform public.log_audit_event('ORDER_EXPIRED', 'order', v_order.id, null);

    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

grant execute on function public.expire_stale_reservations() to authenticated;
