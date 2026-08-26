-- ============================================================================
-- 0008_audit_notifications.sql
-- Audit trail for every privileged action, and in-app notifications for
-- customers as their order moves through the state machine.
-- ============================================================================

create table public.audit_logs (
  id           uuid primary key default gen_random_uuid(),
  admin_user   uuid references public.profiles(id),
  action       text not null,   -- e.g. 'PRODUCT_ADDED', 'PAYMENT_VERIFIED'
  entity       text not null,   -- e.g. 'product', 'order'
  entity_id    uuid,
  metadata     jsonb,
  ip_address   text,
  user_agent   text,
  created_at   timestamptz not null default now()
);

create index audit_logs_entity_idx on public.audit_logs(entity, entity_id);
create index audit_logs_admin_idx on public.audit_logs(admin_user);

create or replace function public.log_audit_event(
  p_action     text,
  p_entity     text,
  p_entity_id  uuid,
  p_metadata   jsonb default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_logs (admin_user, action, entity, entity_id, metadata)
  values (auth.uid(), p_action, p_entity, p_entity_id, p_metadata);
end;
$$;

comment on function public.log_audit_event is
  'Called from workflow functions to record a privileged action. IP/user-agent are
   attached by the Next.js server action layer, not available inside Postgres.';

create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  type        text not null,   -- e.g. 'ORDER_ACCEPTED', 'PAYMENT_VERIFIED'
  title       text not null,
  body        text,
  link        text,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index notifications_user_idx on public.notifications(user_id, is_read);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;

create policy "audit_logs_select_owner_only"
  on public.audit_logs for select
  using (public.is_owner());

-- No write policy: only log_audit_event() (security definer) inserts here.
-- No update/delete policy for anyone — an audit log must not be editable.

create policy "notifications_select_own"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "notifications_update_own_mark_read"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- No insert policy for customers/owners directly — notifications are
-- created by the workflow functions (0009) as part of each state change.
