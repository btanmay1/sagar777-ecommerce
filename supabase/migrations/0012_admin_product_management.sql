-- ============================================================================
-- 0012_admin_product_management.sql
-- Phase 9: owner product-management CMS (/admin/products). Adds the columns
-- the admin form needs (occasion, SEO fields) and the SECURITY DEFINER RPCs
-- required to write to tables that have no direct write policy for anyone —
-- `inventory` (0004) and `audit_logs` (0008) — from the browser/server
-- action layer. Direct table writes to products/product_variants/
-- product_images/categories continue to go through the existing
-- `*_write_owner` RLS policies from 0003; nothing about those changes here.
--
-- Every function below independently re-checks public.is_owner() before
-- writing, exactly like every other SECURITY DEFINER function in this
-- project (CLAUDE.md rule 6) — the GRANT EXECUTE below is what lets an
-- authenticated non-superuser call the function at all, the internal check
-- is what actually authorizes the write. Neither layer is a substitute for
-- the other.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- New product columns the admin form's "Fashion Details" and "SEO" sections
-- need, which the original catalog schema (0003) didn't include.
-- ---------------------------------------------------------------------------

alter table public.products
  add column occasion text,
  add column meta_title text,
  add column meta_description text;

comment on column public.products.occasion is
  'Free-text merchandising tag, e.g. "Bridal", "Festive", "Party Wear" — shown on the product page and used for search/marketing, not a hard taxonomy.';
comment on column public.products.meta_title is
  'Overrides the default <title> built from the product name, if set.';
comment on column public.products.meta_description is
  'Overrides the default meta description built from the product description, if set.';

-- ---------------------------------------------------------------------------
-- admin_log_event: thin owner-checked wrapper around log_audit_event(),
-- whose own EXECUTE was revoked from authenticated in 0011 (by design —
-- it takes no caller-role check of its own, callers must be pre-verified).
-- This lets the admin UI attribute PRODUCT_* actions in audit_logs without
-- re-opening log_audit_event itself.
-- ---------------------------------------------------------------------------

create or replace function public.admin_log_event(
  p_action    text,
  p_entity    text,
  p_entity_id uuid,
  p_metadata  jsonb default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner() then
    raise exception 'admin_log_event: owner only';
  end if;

  perform public.log_audit_event(p_action, p_entity, p_entity_id, p_metadata);
end;
$$;

grant execute on function public.admin_log_event(text, text, uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- admin_create_variant: product_variants has an owner-write RLS policy
-- already (0003), but `inventory` deliberately has NO insert policy for
-- anyone (0004) — every row must come from a function, to guarantee a
-- variant never exists without a matching inventory row. This creates
-- both in one statement, owner-checked, and logs the initial stock as a
-- RESTOCK transaction (not a raw insert) so inventory_transactions stays a
-- complete ledger from the moment a variant is born.
-- ---------------------------------------------------------------------------

create or replace function public.admin_create_variant(
  p_product_id         uuid,
  p_sku                text,
  p_size               text,
  p_color              text,
  p_initial_stock      int default 0,
  p_low_stock_threshold int default 3
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_variant_id uuid;
begin
  if not public.is_owner() then
    raise exception 'admin_create_variant: owner only';
  end if;

  if p_initial_stock < 0 then
    raise exception 'admin_create_variant: initial stock cannot be negative';
  end if;

  insert into public.product_variants (product_id, sku, size, color)
  values (p_product_id, p_sku, nullif(p_size, ''), nullif(p_color, ''))
  returning id into v_variant_id;

  insert into public.inventory (variant_id, available, low_stock_threshold)
  values (v_variant_id, 0, greatest(0, p_low_stock_threshold));

  if p_initial_stock > 0 then
    perform public.adjust_inventory(
      v_variant_id, 'RESTOCK', p_initial_stock, null, auth.uid(),
      'Initial stock on variant creation'
    );
  end if;

  perform public.admin_log_event(
    'VARIANT_CREATED', 'product_variant', v_variant_id,
    jsonb_build_object('product_id', p_product_id, 'sku', p_sku, 'initial_stock', p_initial_stock)
  );

  return v_variant_id;
end;
$$;

grant execute on function public.admin_create_variant(uuid, text, text, text, int, int) to authenticated;

-- ---------------------------------------------------------------------------
-- admin_adjust_stock: owner-facing entry point onto adjust_inventory()'s
-- ADJUSTMENT branch (signed, either direction — 0011). Used both for the
-- admin's manual stock-correction control and, indirectly, whenever the
-- edit form's "Stock" field is changed (the server action computes the
-- delta from current available and calls this once).
-- ---------------------------------------------------------------------------

create or replace function public.admin_adjust_stock(
  p_variant_id uuid,
  p_delta      int,
  p_note       text default 'Owner stock adjustment'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner() then
    raise exception 'admin_adjust_stock: owner only';
  end if;

  if p_delta = 0 then
    return; -- no-op, not an error — the edit form may submit an unchanged value
  end if;

  perform public.adjust_inventory(p_variant_id, 'ADJUSTMENT', p_delta, null, auth.uid(), p_note);

  perform public.admin_log_event(
    'INVENTORY_ADJUSTED', 'product_variant', p_variant_id,
    jsonb_build_object('delta', p_delta, 'note', p_note)
  );
end;
$$;

grant execute on function public.admin_adjust_stock(uuid, int, text) to authenticated;

-- ---------------------------------------------------------------------------
-- admin_delete_variant / admin_delete_product: explicit functions (rather
-- than relying on the client issuing a raw DELETE through RLS) so a
-- foreign-key violation — a variant or product with real order history,
-- which order_items intentionally does NOT cascade away (0006), per
-- CLAUDE.md's "order history is immutable" principle — comes back as one
-- clear, catchable error message instead of a raw Postgres exception.
-- ---------------------------------------------------------------------------

create or replace function public.admin_delete_variant(p_variant_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner() then
    raise exception 'admin_delete_variant: owner only';
  end if;

  begin
    delete from public.product_variants where id = p_variant_id;
  exception when foreign_key_violation then
    raise exception 'This variant has order history and cannot be deleted. Deactivate it instead.';
  end;

  perform public.admin_log_event('VARIANT_DELETED', 'product_variant', p_variant_id, null);
end;
$$;

grant execute on function public.admin_delete_variant(uuid) to authenticated;

create or replace function public.admin_delete_product(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  if not public.is_owner() then
    raise exception 'admin_delete_product: owner only';
  end if;

  select name into v_name from public.products where id = p_product_id;

  if v_name is null then
    raise exception 'admin_delete_product: product not found';
  end if;

  begin
    delete from public.products where id = p_product_id;
  exception when foreign_key_violation then
    raise exception 'This product has order history and cannot be deleted. Archive it instead.';
  end;

  perform public.admin_log_event('PRODUCT_DELETED', 'product', p_product_id, jsonb_build_object('name', v_name));
end;
$$;

grant execute on function public.admin_delete_product(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- admin_duplicate_product: copies a product, its variants, and its image
-- references so an owner can start a new listing from a similar one. New
-- SKU/slug are supplied by the caller (validated for uniqueness by the
-- admin UI before calling this) rather than generated here, since only the
-- UI knows what's already on screen / recently submitted. Duplicates:
--   - are forced inactive (is_active = false) so a half-edited copy never
--     goes live on the storefront by accident,
--   - start every variant at zero stock (a fresh ADJUSTMENT-free INSERT,
--     not a copy of the source's stock — duplicating real inventory
--     counts across two product rows would double-count the same physical
--     stock),
--   - reuse the source's image storage_path values (no file copy — both
--     products point at the same underlying object until the owner
--     uploads real photography for the new one).
-- ---------------------------------------------------------------------------

create or replace function public.admin_duplicate_product(
  p_product_id uuid,
  p_new_sku    text,
  p_new_slug   text,
  p_new_name   text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new_id uuid;
  v_variant record;
  v_new_variant_id uuid;
  v_variant_suffix int := 0;
begin
  if not public.is_owner() then
    raise exception 'admin_duplicate_product: owner only';
  end if;

  insert into public.products (
    sku, category_id, name, slug, description, fabric, work, occasion,
    care_instructions, mrp, price, shipping_weight_g, made_to_order,
    is_featured, is_new_arrival, is_bestseller, is_active,
    meta_title, meta_description, created_by
  )
  select
    p_new_sku, category_id, coalesce(p_new_name, name || ' (Copy)'), p_new_slug,
    description, fabric, work, occasion, care_instructions, mrp, price,
    shipping_weight_g, made_to_order, is_featured, is_new_arrival, is_bestseller,
    false, meta_title, meta_description, auth.uid()
  from public.products
  where id = p_product_id
  returning id into v_new_id;

  if v_new_id is null then
    raise exception 'admin_duplicate_product: source product not found';
  end if;

  for v_variant in
    select sku, size, color, low_stock_threshold
    from public.product_variants pv
    left join public.inventory inv on inv.variant_id = pv.id
    where pv.product_id = p_product_id
  loop
    v_variant_suffix := v_variant_suffix + 1;
    insert into public.product_variants (product_id, sku, size, color)
    values (v_new_id, p_new_sku || '-' || v_variant_suffix, v_variant.size, v_variant.color)
    returning id into v_new_variant_id;

    insert into public.inventory (variant_id, available, low_stock_threshold)
    values (v_new_variant_id, 0, coalesce(v_variant.low_stock_threshold, 3));
  end loop;

  insert into public.product_images (product_id, storage_path, alt_text, sort_order)
  select v_new_id, storage_path, alt_text, sort_order
  from public.product_images
  where product_id = p_product_id and variant_id is null;

  perform public.admin_log_event(
    'PRODUCT_DUPLICATED', 'product', v_new_id,
    jsonb_build_object('source_product_id', p_product_id)
  );

  return v_new_id;
end;
$$;

grant execute on function public.admin_duplicate_product(uuid, text, text, text) to authenticated;
