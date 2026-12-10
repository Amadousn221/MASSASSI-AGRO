-- Candidate: internal supplier registry and immutable draft purchase intentions.
-- No firm purchase, receipt, reservation or stock movement.
begin;
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9][A-Z0-9_-]{0,31}$'),
  business_name text not null check (char_length(btrim(business_name)) between 1 and 160),
  active boolean not null default true,
  created_by uuid not null references public.profiles(id) on delete restrict default auth.uid(),
  created_at timestamptz not null default now()
);

create table public.purchase_intentions (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  packaging_id uuid not null references public.catalog_packagings(id) on delete restrict,
  quantity integer not null check (quantity between 1 and 999999),
  proposed_unit_cost_xof bigint check (proposed_unit_cost_xof is null or proposed_unit_cost_xof between 1 and 1000000000),
  estimated_cost_xof bigint generated always as (quantity::bigint * proposed_unit_cost_xof) stored,
  currency text not null default 'XOF' check (currency='XOF'),
  request_key uuid not null,
  created_by uuid not null references public.profiles(id) on delete restrict default auth.uid(),
  status text not null default 'brouillon' check (status='brouillon'),
  created_at timestamptz not null default now(),
  unique(created_by,request_key)
);
create index purchase_intentions_supplier_idx on public.purchase_intentions(supplier_id,created_at desc);
create index purchase_intentions_packaging_idx on public.purchase_intentions(packaging_id);

alter table public.suppliers enable row level security;
alter table public.purchase_intentions enable row level security;
revoke all on public.suppliers,public.purchase_intentions from public,anon,authenticated;
grant select on public.suppliers,public.purchase_intentions to authenticated;
grant insert (code,business_name) on public.suppliers to authenticated;
grant insert (supplier_id,packaging_id,quantity,proposed_unit_cost_xof,request_key) on public.purchase_intentions to authenticated;

-- Explicit operations role and real AAL2 enforced by the existing invoker view.
-- Neither finance nor admin inherits these permissions. No customer access.
create policy suppliers_read_operations on public.suppliers for select to authenticated
  using (exists(select 1 from public.staff_access where role='operations'));
create policy suppliers_insert_operations on public.suppliers for insert to authenticated
  with check (created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create policy intentions_read_operations on public.purchase_intentions for select to authenticated
  using (exists(select 1 from public.staff_access where role='operations'));
create policy intentions_insert_operations on public.purchase_intentions for insert to authenticated
  with check (created_by=(select auth.uid())
    and exists(select 1 from public.staff_access where role='operations')
    and exists(select 1 from public.suppliers s where s.id=purchase_intentions.supplier_id and s.active)
    and exists(select 1 from public.catalog_packagings p where p.id=purchase_intentions.packaging_id and p.published and p.availability<>'indisponible'));
-- No update, deletion, approval or inventory mutation. No function with elevated privileges.
commit;
