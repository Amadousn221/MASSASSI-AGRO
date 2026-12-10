-- DEV-08A candidate: internal draft planning, no stock or delivery mutation.
begin;
create table public.delivery_zones (
 id uuid primary key default gen_random_uuid(),
 code text not null unique check(code ~ '^[A-Z0-9][A-Z0-9_-]{0,31}$'),
 label text not null check(char_length(btrim(label)) between 1 and 120),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 unique(created_by,request_key)
);
create table public.delivery_runs (
 id uuid primary key default gen_random_uuid(),
 zone_id uuid not null references public.delivery_zones(id) on delete restrict,
 label text not null check(char_length(btrim(label)) between 1 and 120),
 starts_at timestamptz not null,
 ends_at timestamptz not null,
 status text not null default 'brouillon' check(status='brouillon'),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 check(isfinite(starts_at) and isfinite(ends_at) and starts_at<ends_at),
 unique(created_by,request_key)
);
create table public.delivery_assignments (
 id uuid primary key default gen_random_uuid(),
 run_id uuid not null references public.delivery_runs(id) on delete restrict,
 order_id uuid not null unique references public.confirmed_orders(id) on delete restrict,
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 unique(created_by,request_key)
);
create index delivery_runs_zone_idx on public.delivery_runs(zone_id,starts_at);
create index delivery_assignments_run_idx on public.delivery_assignments(run_id,created_at);
alter table public.delivery_zones enable row level security;
alter table public.delivery_runs enable row level security;
alter table public.delivery_assignments enable row level security;
revoke all on public.delivery_zones,public.delivery_runs,public.delivery_assignments from public,anon,authenticated;
grant select on public.delivery_zones,public.delivery_runs,public.delivery_assignments to authenticated;
grant insert(code,label,request_key) on public.delivery_zones to authenticated;
grant insert(zone_id,label,starts_at,ends_at,request_key) on public.delivery_runs to authenticated;
grant insert(run_id,order_id,request_key) on public.delivery_assignments to authenticated;
create policy zones_read_ops on public.delivery_zones for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy zones_insert_ops on public.delivery_zones for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create policy runs_read_ops on public.delivery_runs for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy runs_insert_ops on public.delivery_runs for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations') and exists(select 1 from public.delivery_zones z where z.id=delivery_runs.zone_id));
create policy assignments_read_ops on public.delivery_assignments for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy assignments_insert_ops on public.delivery_assignments for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations') and exists(select 1 from public.delivery_runs r where r.id=delivery_assignments.run_id and r.status='brouillon') and exists(select 1 from public.confirmed_orders o where o.id=delivery_assignments.order_id));
-- Append-only slice; no reassignment, departure, delivery or cancellation until their invariants are implemented.
commit;
