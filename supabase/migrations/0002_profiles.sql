-- ============================================================================
-- 0002_profiles.sql
-- One row per auth.users row. Role lives here, never in a client-editable
-- table, and is never settable by the customer themselves (see RLS below).
-- ============================================================================

create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        user_role not null default 'customer',
  full_name   text,
  phone       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is
  'One row per authenticated user. role is the sole authorization source of truth.';
comment on column public.profiles.role is
  'customer or owner. Never editable by the user themselves — see update policy.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Helper: is the currently authenticated user an owner? Defined here (not
-- 0001) because a `language sql` function body is checked against real
-- objects at CREATE time, and this one queries profiles. SECURITY DEFINER
-- + fixed search_path so it's safe to use inside other tables' RLS policies
-- without recursive RLS evaluation on profiles itself.
-- ---------------------------------------------------------------------------

create or replace function public.is_owner()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'owner'
  );
$$;

comment on function public.is_owner() is
  'True if the currently authenticated user has role = owner. Used inside RLS policies.';

-- ---------------------------------------------------------------------------
-- Auto-create a profile row whenever a new auth user signs up.
-- Every new signup is a customer. Owner accounts are promoted manually by
-- an existing owner (or directly in the Supabase dashboard for the first
-- owner) — there is deliberately no self-serve path to the owner role.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_select_owner_all"
  on public.profiles for select
  using (public.is_owner());

-- A user may update their own name/phone, but role is protected: this
-- policy's WITH CHECK still allows role in the row because RLS can't easily
-- diff columns, so role escalation is additionally blocked by revoking
-- column-level UPDATE on role from anon/authenticated below.
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

revoke update (role) on public.profiles from authenticated;

-- No insert/delete policies for authenticated users — profiles are only
-- ever created by the handle_new_user trigger (security definer) and never
-- deleted directly (deleting the auth.users row cascades instead).
