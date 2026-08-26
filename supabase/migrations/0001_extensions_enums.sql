-- ============================================================================
-- 0001_extensions_enums.sql
-- Extensions, enum types, and small helper functions shared by every table.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type user_role as enum ('customer', 'owner');

-- The full order state machine from CLAUDE.md rule 4. Every transition is
-- enforced in code (see 0009_order_workflow_functions.sql) — this type just
-- constrains the column to valid states, it does not enforce transitions.
create type order_status as enum (
  'PENDING_OWNER_APPROVAL',
  'REJECTED',
  'PAYMENT_PENDING',
  'PAYMENT_SUBMITTED',
  'PAYMENT_REJECTED',
  'ORDER_CONFIRMED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
);

create type payment_submission_status as enum (
  'SUBMITTED',
  'VERIFIED',
  'REJECTED'
);

create type inventory_txn_type as enum (
  'RESERVE',   -- customer requested an order -> available down, reserved up
  'RELEASE',   -- owner rejected / payment rejected / expired -> reserved down, available up
  'SOLD',      -- payment verified -> reserved down, sold up
  'RESTOCK',   -- owner added stock -> available up
  'ADJUSTMENT' -- manual correction by owner, can be positive or negative
);

-- Note: is_owner() is defined in 0002_profiles.sql, right after the
-- profiles table it queries exists — a `language sql` function's body is
-- validated against real objects at CREATE time, so it can't be defined
-- here yet.

-- ---------------------------------------------------------------------------
-- Helper: generic updated_at trigger
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
