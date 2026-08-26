-- ============================================================================
-- 0007_payments.sql
-- Manual UPI payment flow, built behind an abstraction so a real gateway
-- (Razorpay etc., see src/lib/payments/) can be added later without
-- touching this schema's consumers. A UTR is evidence a customer submitted,
-- never proof of payment — status only becomes VERIFIED via owner action
-- in the verify_payment() function (0009), never automatically.
-- ============================================================================

create table public.payment_requests (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null unique references public.orders(id) on delete cascade,
  amount        numeric(10, 2) not null,
  upi_id        text not null,
  method        text not null default 'MANUAL_UPI',  -- future: 'RAZORPAY', etc.
  expires_at    timestamptz,
  created_at    timestamptz not null default now()
);

create table public.payment_submissions (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid not null references public.orders(id) on delete cascade,
  payment_request_id  uuid not null references public.payment_requests(id),
  utr                 text not null,
  submitted_amount    numeric(10, 2) not null,
  screenshot_path     text,  -- Supabase Storage path, optional proof upload
  status              payment_submission_status not null default 'SUBMITTED',
  verified_by         uuid references public.profiles(id),
  verified_at         timestamptz,
  rejection_reason    text,
  created_at          timestamptz not null default now()
);

create index payment_submissions_order_idx on public.payment_submissions(order_id);

-- Only one SUBMITTED (i.e. still-pending-review) submission per order at a
-- time — prevents a customer from spamming duplicate submissions while one
-- is awaiting owner review (CLAUDE.md / spec section 18, duplicate payment).
create unique index payment_submissions_one_pending_per_order
  on public.payment_submissions(order_id)
  where status = 'SUBMITTED';

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.payment_requests enable row level security;
alter table public.payment_submissions enable row level security;

create policy "payment_requests_select_own"
  on public.payment_requests for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "payment_requests_select_owner_all"
  on public.payment_requests for select
  using (public.is_owner());

create policy "payment_submissions_select_own"
  on public.payment_submissions for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "payment_submissions_select_owner_all"
  on public.payment_submissions for select
  using (public.is_owner());

-- No direct write policies: payment_requests are created by accept_order(),
-- payment_submissions by submit_payment(), both in 0009, both re-checking
-- caller identity/role and order status server-side before writing.
