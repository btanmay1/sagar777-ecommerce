-- ============================================================================
-- 0003_catalog.sql
-- Product catalog: categories -> products -> product_variants -> images.
-- Price/stock truth lives here; the frontend only ever displays it.
-- ============================================================================

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,          -- e.g. 'lehengas'
  name        text not null,                 -- e.g. 'Lehengas'
  description text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.products (
  id                  uuid primary key default gen_random_uuid(),
  sku                 text not null unique,
  category_id         uuid not null references public.categories(id) on delete restrict,
  name                text not null,
  slug                text not null unique,   -- e.g. 'royal-maroon-bridal-lehenga'
  description         text,
  fabric              text,
  work                text,                    -- embroidery / zari / mirror-work etc.
  care_instructions   text,
  mrp                 numeric(10, 2) not null check (mrp >= 0),
  price               numeric(10, 2) not null check (price >= 0),
  shipping_weight_g   int,
  made_to_order       boolean not null default false,
  is_featured         boolean not null default false,
  is_new_arrival      boolean not null default false,
  is_bestseller       boolean not null default false,
  is_active           boolean not null default true,
  created_by          uuid references public.profiles(id),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint price_not_above_mrp check (price <= mrp)
);

create index products_category_idx on public.products(category_id);
create index products_active_idx on public.products(is_active) where is_active;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  sku         text not null unique,   -- full variant SKU, e.g. RML-001-RED-M
  size        text,                   -- e.g. 'S', 'M', 'Free Size'
  color       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  unique (product_id, size, color)
);

create index product_variants_product_idx on public.product_variants(product_id);

create table public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  variant_id  uuid references public.product_variants(id) on delete set null,
  storage_path text not null,   -- path within the 'product-images' Storage bucket
  alt_text    text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create index product_images_product_idx on public.product_images(product_id);

-- ---------------------------------------------------------------------------
-- RLS — public catalog is readable by anyone (including anonymous
-- visitors, per "browse without login"); every write is owner-only.
-- ---------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;

create policy "categories_select_active_public"
  on public.categories for select
  to anon, authenticated
  using (is_active or public.is_owner());

create policy "categories_write_owner"
  on public.categories for all
  using (public.is_owner())
  with check (public.is_owner());

create policy "products_select_active_public"
  on public.products for select
  to anon, authenticated
  using (is_active or public.is_owner());

create policy "products_write_owner"
  on public.products for all
  using (public.is_owner())
  with check (public.is_owner());

create policy "variants_select_public"
  on public.product_variants for select
  to anon, authenticated
  using (
    is_active
    or public.is_owner()
    or exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active
    )
  );

create policy "variants_write_owner"
  on public.product_variants for all
  using (public.is_owner())
  with check (public.is_owner());

create policy "images_select_public"
  on public.product_images for select
  to anon, authenticated
  using (true);

create policy "images_write_owner"
  on public.product_images for all
  using (public.is_owner())
  with check (public.is_owner());
