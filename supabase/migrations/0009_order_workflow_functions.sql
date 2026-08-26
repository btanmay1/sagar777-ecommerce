-- ============================================================================
-- 0009_order_workflow_functions.sql
-- Every write to orders / order_items / inventory / payment_* goes through
-- one of these SECURITY DEFINER functions. Each one:
--   1. Re-checks the caller's identity/role itself (never trusts RLS alone,
--      since it runs with elevated privilege).
--   2. Validates the CURRENT status before moving to the next one, so the
--      state machine in CLAUDE.md rule 4 can't be skipped or reversed.
--   3. Computes money from the products table, never from a parameter.
--   4. Writes an order_status_history row and an audit_logs row.
-- Call these via supabase.rpc(...) from server actions/route handlers —
-- never give the browser a raw UPDATE path to these tables.
-- ============================================================================

create sequence public.order_number_seq start 1;

create or replace function public.generate_order_number()
returns text
language sql
as $$
  select 'SGR-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.order_number_seq')::text, 6, '0');
$$;

-- ---------------------------------------------------------------------------
-- 1. request_order — customer creates a PENDING_OWNER_APPROVAL order.
-- p_items: jsonb array like [{"variant_id": "...", "quantity": 2}, ...]
-- Shipping is currently a flat placeholder (free above a threshold) —
-- the business's real shipping/threshold policy from Phase 0 discovery
-- should replace the two constants below before launch.
-- ---------------------------------------------------------------------------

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

  insert into public.orders (id, order_number, user_id, status, address_id, subtotal, shipping_fee, discount_total, total)
  values (v_order_id, public.generate_order_number(), v_user_id, 'PENDING_OWNER_APPROVAL', p_address_id, v_subtotal, v_shipping, 0, v_total);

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

-- ---------------------------------------------------------------------------
-- 2. accept_order — owner accepts a pending request, issuing payment
-- instructions. p_upi_id is passed in from the caller (server action reads
-- it from env) rather than hardcoded, so it can be changed without a
-- migration.
-- ---------------------------------------------------------------------------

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

  update public.orders
    set status = 'PAYMENT_PENDING', accepted_at = now(), reviewed_by = v_owner_id
    where id = p_order_id;

  insert into public.payment_requests (order_id, amount, upi_id)
  values (p_order_id, v_total, p_upi_id);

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
-- 3. reject_order — owner rejects a pending request; releases reservation.
-- ---------------------------------------------------------------------------

create or replace function public.reject_order(
  p_order_id uuid,
  p_reason   text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid := auth.uid();
  v_status   order_status;
  v_item     record;
begin
  if not public.is_owner() then
    raise exception 'reject_order: only an owner may reject an order request';
  end if;

  select status into v_status from public.orders where id = p_order_id for update;

  if not found then
    raise exception 'reject_order: order % not found', p_order_id;
  end if;

  if v_status <> 'PENDING_OWNER_APPROVAL' then
    raise exception 'reject_order: order is in status %, expected PENDING_OWNER_APPROVAL', v_status;
  end if;

  for v_item in select variant_id, quantity from public.order_items where order_id = p_order_id
  loop
    perform public.adjust_inventory(v_item.variant_id, 'RELEASE', v_item.quantity, p_order_id, v_owner_id, 'Released on order rejection');
  end loop;

  update public.orders
    set status = 'REJECTED', rejected_at = now(), reviewed_by = v_owner_id, rejection_reason = p_reason
    where id = p_order_id;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by, note)
  values (p_order_id, 'PENDING_OWNER_APPROVAL', 'REJECTED', v_owner_id, p_reason);

  insert into public.notifications (user_id, type, title, body, link)
  select user_id, 'ORDER_REJECTED', 'Order request declined', p_reason, '/account/orders/' || id
  from public.orders where id = p_order_id;

  perform public.log_audit_event('ORDER_REJECTED', 'order', p_order_id, jsonb_build_object('reason', p_reason));
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. submit_payment — customer submits a UTR. Never auto-verifies.
-- ---------------------------------------------------------------------------

create or replace function public.submit_payment(
  p_order_id        uuid,
  p_utr             text,
  p_submitted_amount numeric,
  p_screenshot_path text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id  uuid := auth.uid();
  v_status   order_status;
  v_owner_of uuid;
  v_pr_id    uuid;
  v_sub_id   uuid;
begin
  select status, user_id into v_status, v_owner_of from public.orders where id = p_order_id for update;

  if not found or v_owner_of <> v_user_id then
    raise exception 'submit_payment: order not found or not owned by caller';
  end if;

  if v_status not in ('PAYMENT_PENDING', 'PAYMENT_REJECTED') then
    raise exception 'submit_payment: order is in status %, cannot submit payment', v_status;
  end if;

  select id into v_pr_id from public.payment_requests where order_id = p_order_id;

  if not found then
    raise exception 'submit_payment: no payment request exists for this order';
  end if;

  -- The partial unique index (0007) also enforces this; the explicit check
  -- gives a clearer error message than a raw constraint violation.
  if exists (select 1 from public.payment_submissions where order_id = p_order_id and status = 'SUBMITTED') then
    raise exception 'submit_payment: a submission is already awaiting review for this order';
  end if;

  insert into public.payment_submissions (order_id, payment_request_id, utr, submitted_amount, screenshot_path)
  values (p_order_id, v_pr_id, p_utr, p_submitted_amount, p_screenshot_path)
  returning id into v_sub_id;

  update public.orders set status = 'PAYMENT_SUBMITTED', payment_submitted_at = now() where id = p_order_id;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by)
  values (p_order_id, v_status, 'PAYMENT_SUBMITTED', v_user_id);

  perform public.log_audit_event('PAYMENT_SUBMITTED', 'order', p_order_id, jsonb_build_object('utr', p_utr));

  return v_sub_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. verify_payment — owner confirms the UTR against their own bank/UPI
-- app and clicks Verify. This is the ONLY path to ORDER_CONFIRMED and the
-- ONLY path that converts reserved stock to sold.
-- ---------------------------------------------------------------------------

create or replace function public.verify_payment(
  p_submission_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id  uuid := auth.uid();
  v_order_id  uuid;
  v_sub_status payment_submission_status;
  v_order_status_val order_status;
  v_item      record;
begin
  if not public.is_owner() then
    raise exception 'verify_payment: only an owner may verify a payment';
  end if;

  select order_id, status into v_order_id, v_sub_status from public.payment_submissions where id = p_submission_id for update;

  if not found then
    raise exception 'verify_payment: submission % not found', p_submission_id;
  end if;

  if v_sub_status <> 'SUBMITTED' then
    raise exception 'verify_payment: submission is in status %, expected SUBMITTED', v_sub_status;
  end if;

  select status into v_order_status_val from public.orders where id = v_order_id for update;

  if v_order_status_val <> 'PAYMENT_SUBMITTED' then
    raise exception 'verify_payment: order is in status %, expected PAYMENT_SUBMITTED', v_order_status_val;
  end if;

  update public.payment_submissions
    set status = 'VERIFIED', verified_by = v_owner_id, verified_at = now()
    where id = p_submission_id;

  update public.orders set status = 'ORDER_CONFIRMED', confirmed_at = now() where id = v_order_id;

  for v_item in select variant_id, quantity from public.order_items where order_id = v_order_id
  loop
    perform public.adjust_inventory(v_item.variant_id, 'SOLD', v_item.quantity, v_order_id, v_owner_id, 'Payment verified');
  end loop;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by)
  values (v_order_id, 'PAYMENT_SUBMITTED', 'ORDER_CONFIRMED', v_owner_id);

  insert into public.notifications (user_id, type, title, body, link)
  select user_id, 'PAYMENT_VERIFIED', 'Payment verified — order confirmed', 'Order ' || order_number || ' is confirmed and will be packed shortly.', '/account/orders/' || id
  from public.orders where id = v_order_id;

  perform public.log_audit_event('PAYMENT_VERIFIED', 'order', v_order_id, jsonb_build_object('submission_id', p_submission_id));
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. reject_payment — owner rejects a submitted UTR (fake/mismatched/etc).
-- Inventory stays reserved so the customer can submit a corrected UTR.
-- ---------------------------------------------------------------------------

create or replace function public.reject_payment(
  p_submission_id uuid,
  p_reason        text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id  uuid := auth.uid();
  v_order_id  uuid;
  v_sub_status payment_submission_status;
begin
  if not public.is_owner() then
    raise exception 'reject_payment: only an owner may reject a payment';
  end if;

  select order_id, status into v_order_id, v_sub_status from public.payment_submissions where id = p_submission_id for update;

  if not found or v_sub_status <> 'SUBMITTED' then
    raise exception 'reject_payment: submission not found or not awaiting review';
  end if;

  update public.payment_submissions
    set status = 'REJECTED', verified_by = v_owner_id, verified_at = now(), rejection_reason = p_reason
    where id = p_submission_id;

  update public.orders set status = 'PAYMENT_REJECTED' where id = v_order_id;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by, note)
  values (v_order_id, 'PAYMENT_SUBMITTED', 'PAYMENT_REJECTED', v_owner_id, p_reason);

  insert into public.notifications (user_id, type, title, body, link)
  select user_id, 'PAYMENT_REJECTED', 'Payment could not be verified', p_reason, '/account/orders/' || id
  from public.orders where id = v_order_id;

  perform public.log_audit_event('PAYMENT_REJECTED', 'order', v_order_id, jsonb_build_object('reason', p_reason));
end;
$$;

-- ---------------------------------------------------------------------------
-- 7–9. Fulfilment: PACKED -> SHIPPED -> DELIVERED. Owner-only, forward-only.
-- ---------------------------------------------------------------------------

create or replace function public.mark_order_packed(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid := auth.uid();
  v_status   order_status;
begin
  if not public.is_owner() then
    raise exception 'mark_order_packed: owner only';
  end if;

  select status into v_status from public.orders where id = p_order_id for update;

  if v_status <> 'ORDER_CONFIRMED' then
    raise exception 'mark_order_packed: order is in status %, expected ORDER_CONFIRMED', v_status;
  end if;

  update public.orders set status = 'PACKED', packed_at = now() where id = p_order_id;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by)
  values (p_order_id, 'ORDER_CONFIRMED', 'PACKED', v_owner_id);

  perform public.log_audit_event('ORDER_PACKED', 'order', p_order_id, null);
end;
$$;

create or replace function public.mark_order_shipped(
  p_order_id        uuid,
  p_tracking_number text,
  p_carrier         text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid := auth.uid();
  v_status   order_status;
begin
  if not public.is_owner() then
    raise exception 'mark_order_shipped: owner only';
  end if;

  select status into v_status from public.orders where id = p_order_id for update;

  if v_status <> 'PACKED' then
    raise exception 'mark_order_shipped: order is in status %, expected PACKED', v_status;
  end if;

  update public.orders
    set status = 'SHIPPED', shipped_at = now(), tracking_number = p_tracking_number, carrier = p_carrier
    where id = p_order_id;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by, note)
  values (p_order_id, 'PACKED', 'SHIPPED', v_owner_id, p_tracking_number);

  insert into public.notifications (user_id, type, title, body, link)
  select user_id, 'ORDER_SHIPPED', 'Your order has shipped', 'Tracking: ' || p_tracking_number, '/account/orders/' || id
  from public.orders where id = p_order_id;

  perform public.log_audit_event('ORDER_SHIPPED', 'order', p_order_id, jsonb_build_object('tracking_number', p_tracking_number));
end;
$$;

create or replace function public.mark_order_delivered(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid := auth.uid();
  v_status   order_status;
begin
  if not public.is_owner() then
    raise exception 'mark_order_delivered: owner only';
  end if;

  select status into v_status from public.orders where id = p_order_id for update;

  if v_status <> 'SHIPPED' then
    raise exception 'mark_order_delivered: order is in status %, expected SHIPPED', v_status;
  end if;

  update public.orders set status = 'DELIVERED', delivered_at = now() where id = p_order_id;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by)
  values (p_order_id, 'SHIPPED', 'DELIVERED', v_owner_id);

  insert into public.notifications (user_id, type, title, body, link)
  select user_id, 'ORDER_DELIVERED', 'Order delivered', 'We hope you love it!', '/account/orders/' || id
  from public.orders where id = p_order_id;

  perform public.log_audit_event('ORDER_DELIVERED', 'order', p_order_id, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- 10. cancel_order — owner any time before ORDER_CONFIRMED; customer only
-- while still PENDING_OWNER_APPROVAL or PAYMENT_PENDING (i.e. before they've
-- submitted a UTR). Once stock has been marked SOLD (ORDER_CONFIRMED+), use
-- the admin dashboard's separate returns/restock flow instead — cancelling
-- here on shipped/delivered goods would silently un-sell stock that already
-- left the building.
-- ---------------------------------------------------------------------------

create or replace function public.cancel_order(
  p_order_id uuid,
  p_reason   text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_id uuid := auth.uid();
  v_status    order_status;
  v_owner_of  uuid;
  v_item      record;
  v_cancellable order_status[] := array['PENDING_OWNER_APPROVAL','PAYMENT_PENDING','PAYMENT_SUBMITTED','PAYMENT_REJECTED'];
begin
  select status, user_id into v_status, v_owner_of from public.orders where id = p_order_id for update;

  if not found then
    raise exception 'cancel_order: order % not found', p_order_id;
  end if;

  if not public.is_owner() and v_caller_id <> v_owner_of then
    raise exception 'cancel_order: not authorized for this order';
  end if;

  if not public.is_owner() and v_status not in ('PENDING_OWNER_APPROVAL', 'PAYMENT_PENDING') then
    raise exception 'cancel_order: customers may only cancel before payment is submitted';
  end if;

  if not (v_status = any(v_cancellable)) then
    raise exception 'cancel_order: order is in status %, cannot be cancelled here', v_status;
  end if;

  for v_item in select variant_id, quantity from public.order_items where order_id = p_order_id
  loop
    perform public.adjust_inventory(v_item.variant_id, 'RELEASE', v_item.quantity, p_order_id, v_caller_id, 'Released on order cancellation');
  end loop;

  update public.orders set status = 'CANCELLED', cancelled_at = now() where id = p_order_id;

  insert into public.order_status_history (order_id, from_status, to_status, changed_by, note)
  values (p_order_id, v_status, 'CANCELLED', v_caller_id, p_reason);

  insert into public.notifications (user_id, type, title, body, link)
  select user_id, 'ORDER_CANCELLED', 'Order cancelled', p_reason, '/account/orders/' || id
  from public.orders where id = p_order_id;

  perform public.log_audit_event('ORDER_CANCELLED', 'order', p_order_id, jsonb_build_object('reason', p_reason));
end;
$$;
