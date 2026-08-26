-- ============================================================================
-- 0010_seed_and_storage.sql
-- Real category taxonomy (structural, not product data — safe to seed) and
-- the Storage bucket + policies for product photography.
-- ============================================================================

insert into public.categories (slug, name, sort_order) values
  ('lehengas',  'Lehengas',  1),
  ('sarees',    'Sarees',    2),
  ('suits',     'Suits',     3),
  ('anarkalis', 'Anarkalis', 4),
  ('dupattas',  'Dupattas',  5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Storage: product images live in a public-read bucket (product photography
-- isn't sensitive and needs to be fast/CDN-cached for the storefront).
-- Only owners can upload/replace/delete.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_bucket_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "product_images_bucket_owner_write"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_owner());

create policy "product_images_bucket_owner_update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_owner());

create policy "product_images_bucket_owner_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_owner());

-- Payment screenshots (optional proof upload) are private: only the
-- uploading customer and owners can read them.
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

create policy "payment_proofs_owner_read"
  on storage.objects for select
  using (bucket_id = 'payment-proofs' and public.is_owner());

create policy "payment_proofs_customer_read_own"
  on storage.objects for select
  using (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "payment_proofs_customer_upload_own"
  on storage.objects for insert
  with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
