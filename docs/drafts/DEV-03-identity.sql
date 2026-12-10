-- DRAFT ONLY — not a migration. Review and test against a fresh local Supabase.
-- No production data, no deployment, no privileged browser client.
begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 120),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_name text not null check (char_length(btrim(business_name)) between 1 and 200),
  segment text not null check (segment in ('grand_acheteur','grossiste','revendeur_detaillant')),
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.customer_memberships (
  customer_id uuid not null references public.customers(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  active boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (customer_id, user_id)
);
create index customer_memberships_user_idx on public.customer_memberships(user_id, customer_id) where active;

create table private.staff_roles (
  user_id uuid not null references public.profiles(id) on delete restrict,
  role text not null check (role in ('operations','finance','admin')),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.catalog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  published boolean not null default false
);

create table public.catalog_products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.catalog_categories(id) on delete restrict,
  sku text not null unique check (char_length(btrim(sku)) between 1 and 64),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) between 1 and 160),
  public_description text not null default '',
  published boolean not null default false
);
create index catalog_products_category_idx on public.catalog_products(category_id) where published;

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.customer_memberships enable row level security;
alter table private.staff_roles enable row level security;
alter table public.catalog_categories enable row level security;
alter table public.catalog_products enable row level security;

revoke all on table public.profiles, public.customers, public.customer_memberships,
  public.catalog_categories, public.catalog_products, private.staff_roles
  from public, anon, authenticated;
grant select on public.catalog_categories, public.catalog_products to anon, authenticated;
grant select on public.profiles, public.customers, public.customer_memberships to authenticated;

create policy profiles_select_self_active on public.profiles
  for select to authenticated
  using (active and id = (select auth.uid()));

create policy memberships_select_self_active on public.customer_memberships
  for select to authenticated
  using (active and user_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = customer_memberships.user_id and p.active));

create policy customers_select_members on public.customers
  for select to authenticated
  using (active and exists (
    select 1 from public.customer_memberships m
    where m.customer_id = customers.id and m.user_id = (select auth.uid()) and m.active
  ));

create policy categories_select_published on public.catalog_categories
  for select to anon, authenticated
  using (published);

create policy products_select_published on public.catalog_products
  for select to anon, authenticated
  using (published and exists (
    select 1 from public.catalog_categories c where c.id = catalog_products.category_id and c.published
  ));

-- No INSERT, UPDATE, DELETE or staff policies yet. Deny by default.
-- No public functions, no service-role use, no automatic privilege assignment.
commit;
