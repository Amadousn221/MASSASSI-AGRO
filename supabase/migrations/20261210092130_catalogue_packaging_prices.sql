-- Candidate: generate the migration using the pinned local CLI in CI.
-- No commercial data; publication explicit; monetary amounts in integer XOF.
begin;
create table public.catalog_packagings (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.catalog_products(id) on delete restrict,
  code text not null check (code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text not null check (char_length(btrim(label)) between 1 and 120),
  unit_code text not null check (unit_code in ('kg','g','piece','sac','caisse','carton','lot')),
  quantity numeric(12,3) not null check (quantity > 0 and quantity <= 1000000),
  availability text not null default 'a_confirmer' check (availability in ('a_confirmer','indisponible')),
  published boolean not null default false,
  unique(product_id,code)
);
create index catalog_packagings_product_idx on public.catalog_packagings(product_id) where published;

create table public.catalog_prices (
  id uuid primary key default gen_random_uuid(),
  packaging_id uuid not null references public.catalog_packagings(id) on delete restrict,
  amount_xof bigint not null check (amount_xof > 0 and amount_xof <= 1000000000),
  currency text not null default 'XOF' check (currency = 'XOF'),
  valid_from timestamptz not null,
  valid_until timestamptz,
  published boolean not null default false,
  check (valid_until is null or valid_until > valid_from),
  unique(packaging_id,valid_from)
);
-- One explicitly published price per packaging. Archive before publishing another.
-- No simultaneous segment discounts or scheduled price rotation in this first slice.
create unique index catalog_prices_one_published_idx on public.catalog_prices(packaging_id) where published;

alter table public.catalog_packagings enable row level security;
alter table public.catalog_prices enable row level security;
revoke all on public.catalog_packagings, public.catalog_prices from public, anon, authenticated;
grant select on public.catalog_packagings, public.catalog_prices to anon, authenticated;

create policy packagings_select_published on public.catalog_packagings
  for select to anon, authenticated
  using (published and exists (
    select 1 from public.catalog_products p
    where p.id = catalog_packagings.product_id and p.published
  ));

create policy prices_select_current on public.catalog_prices
  for select to anon, authenticated
  using (
    published and valid_from <= now() and (valid_until is null or valid_until > now())
    and exists (
      select 1 from public.catalog_packagings p
      where p.id = catalog_prices.packaging_id and p.published
    )
  );
-- No client or staff writes yet. Costs, stock and margins are not public catalog fields.
commit;
