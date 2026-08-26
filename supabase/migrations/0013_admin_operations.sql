-- ============================================================================
-- 0013_admin_operations.sql
-- Phase 9 (owner operations console). Adds exactly one new database object:
-- an owner-only RPC that lets the admin Inventory screen move stock without
-- ever writing to `inventory`/`inventory_transactions` directly from the
-- browser.
--
-- Why a new function instead of calling adjust_inventory() from the admin
-- UI: adjust_inventory() had EXECUTE revoked from anon/authenticated in
-- 0011 specifically because it takes a raw signed quantity + txn type with
-- no caller-role check of its own — it's meant to be called only from
-- inside other SECURITY DEFINER functions, under THEIR privileges. Reusing
-- that pattern here (rather than re-granting EXECUTE on adjust_inventory
-- itself) keeps the "internal primitive vs. owner-facing entry point"
-- separation the 0011 hardening pass established, and lets this function
-- enforce admin-console-specific rules (REMOVE/ADJUST require a note,
-- quantities are validated per action) that adjust_inventory() itself
-- deliberately doesn't know about.
--
-- Maps to the three admin Inventory actions:
--   Add Stock    -> RESTOCK,   always increases `available`.
--   Remove Stock -> ADJUSTMENT with a negative delta (write-off/shrinkage);
--                   note is required so the ledger always explains why.
--   Adjust Stock -> ADJUSTMENT with a signed delta (correction, either
--                   direction); note is required for the same reason.
-- ============================================================================

create or replace function public.owner_adjust_stock(
  p_variant_id uuid,
  p_action     text,   -- 'ADD' | 'REMOVE' | 'ADJUST'
  p_quantity   int,    -- positive for ADD/REMOVE (direction implied by action); signed for ADJUST
  p_note       text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid := auth.uid();
begin
  if not public.is_owner() then
    raise exception 'owner_adjust_stock: owner only';
  end if;

  if not exists (select 1 from public.product_variants where id = p_variant_id) then
    raise exception 'owner_adjust_stock: variant % not found', p_variant_id;
  end if;

  if p_action = 'ADD' then
    if p_quantity is null or p_quantity <= 0 then
      raise exception 'owner_adjust_stock: quantity must be positive for ADD';
    end if;
    perform public.adjust_inventory(
      p_variant_id, 'RESTOCK', p_quantity, null, v_owner_id,
      coalesce(nullif(trim(p_note), ''), 'Stock added by owner')
    );

  elsif p_action = 'REMOVE' then
    if p_quantity is null or p_quantity <= 0 then
      raise exception 'owner_adjust_stock: quantity must be positive for REMOVE';
    end if;
    if nullif(trim(p_note), '') is null then
      raise exception 'owner_adjust_stock: a note is required when removing stock';
    end if;
    perform public.adjust_inventory(
      p_variant_id, 'ADJUSTMENT', -p_quantity, null, v_owner_id, p_note
    );

  elsif p_action = 'ADJUST' then
    if p_quantity is null or p_quantity = 0 then
      raise exception 'owner_adjust_stock: quantity must not be zero for ADJUST';
    end if;
    if nullif(trim(p_note), '') is null then
      raise exception 'owner_adjust_stock: a note is required for a stock adjustment';
    end if;
    perform public.adjust_inventory(
      p_variant_id, 'ADJUSTMENT', p_quantity, null, v_owner_id, p_note
    );

  else
    raise exception 'owner_adjust_stock: unknown action %, expected ADD, REMOVE, or ADJUST', p_action;
  end if;

  perform public.log_audit_event(
    'INVENTORY_' || p_action, 'product_variant', p_variant_id,
    jsonb_build_object('quantity', p_quantity, 'note', p_note)
  );
end;
$$;

comment on function public.owner_adjust_stock(uuid, text, int, text) is
  'Owner-only entry point for the admin Inventory screen (Add/Remove/Adjust Stock). Re-checks is_owner() itself, then delegates to adjust_inventory() so every movement still goes through the one sanctioned inventory_transactions writer.';

grant execute on function public.owner_adjust_stock(uuid, text, int, text) to authenticated;
