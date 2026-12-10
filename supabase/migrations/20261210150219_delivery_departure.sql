-- DEV-08D candidate; requires integrated DEV-08C migration.
begin;
create table public.delivery_departures (
 id uuid primary key default gen_random_uuid(),
 run_id uuid not null unique references public.delivery_runs(id) on delete restrict,
 expected_assignments jsonb not null check(jsonb_typeof(expected_assignments)='array' and jsonb_array_length(expected_assignments) between 1 and 100),
 manifest jsonb not null check(jsonb_typeof(manifest)='array'),
 reason text not null check(char_length(btrim(reason)) between 1 and 300),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 unique(created_by,request_key)
);
alter table public.delivery_departures enable row level security;
revoke all on public.delivery_departures from public,anon,authenticated;
grant select on public.delivery_departures to authenticated;
grant insert(run_id,expected_assignments,reason,request_key) on public.delivery_departures to authenticated;
create policy departures_read_ops on public.delivery_departures for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy departures_insert_ops on public.delivery_departures for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));

-- Serialize only logistics writes for the pilot. No shared lock on unrelated procurement.
-- Fresh queries AFTER acquisition require READ COMMITTED and a VOLATILE function.
create function private.guard_assignment_after_departure() returns trigger
language plpgsql volatile security invoker set search_path='' as $body$
declare source_run uuid; target_run uuid;
begin
 if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied';end if;
 if current_setting('transaction_isolation')<>'read committed' then raise exception using errcode='25001',message='read committed required';end if;
 perform pg_catalog.pg_advisory_xact_lock(771028,8);
 if TG_TABLE_NAME='delivery_assignments' then
   target_run:=new.run_id;
 else
   source_run:=new.from_run_id;target_run:=new.to_run_id;
 end if;
 if exists(select 1 from public.delivery_departures where run_id in (source_run,target_run)) then
   raise exception using errcode='22023',message='departed run is frozen';
 end if;
 return new;
end $body$;
revoke all on function private.guard_assignment_after_departure() from public,anon,authenticated;
create trigger a_guard_initial_assignment before insert on public.delivery_assignments for each row execute function private.guard_assignment_after_departure();
create trigger a_guard_assignment_change before insert on public.delivery_assignment_changes for each row execute function private.guard_assignment_after_departure();

create function private.prepare_delivery_departure() returns trigger
language plpgsql volatile security invoker set search_path='' as $body$
declare expected jsonb; snapshot jsonb; assignment_count bigint;
begin
 if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied';end if;
 if current_setting('transaction_isolation')<>'read committed' then raise exception using errcode='25001',message='read committed required';end if;
 perform pg_catalog.pg_advisory_xact_lock(771028,8);
 if not exists(select 1 from public.delivery_runs where id=new.run_id and status='brouillon') or exists(select 1 from public.delivery_departures where run_id=new.run_id) then
   raise exception using errcode='22023',message='draft run required';
 end if;
 select count(*),jsonb_agg(jsonb_build_object('order_id',order_id,'revision',revision) order by order_id)
 into assignment_count,expected from public.delivery_assignment_state where run_id=new.run_id;
 if assignment_count not between 1 and 100 or new.expected_assignments is distinct from expected then raise exception using errcode='22023',message='stale or empty manifest';end if;
 -- Check exact membership and all required lines using one SELECT statement snapshot.
 if exists(
   select 1 from public.delivery_assignment_state a
   join public.confirmed_orders o on o.id=a.order_id
   join public.order_offers f on f.id=o.offer_id
   where a.run_id=new.run_id and (
     jsonb_array_length(f.snapshot_items) not between 1 and 50
     or (select count(*) from public.delivery_preparation_lines p where p.run_id=a.run_id and p.order_id=a.order_id)<>jsonb_array_length(f.snapshot_items)
   )
 ) or exists(
   select 1 from public.delivery_preparation_lines p where p.run_id=new.run_id and
    (p.ordered_quantity<1 or p.remaining_to_dispatch<>0 or p.dispatched_quantity<>p.ordered_quantity or p.reserved_quantity<>0)
 ) then raise exception using errcode='22023',message='incomplete dispatch';end if;
 select jsonb_agg(jsonb_build_object('order_id',p.order_id,'packaging_id',p.packaging_id,'product_name',p.product_name,'packaging_label',p.packaging_label,'unit_code',p.unit_code,'pack_quantity',p.pack_quantity,'ordered_quantity',p.ordered_quantity,'dispatched_quantity',p.dispatched_quantity) order by p.order_id,p.packaging_id)
 into snapshot from public.delivery_preparation_lines p where p.run_id=new.run_id;
 if snapshot is null or jsonb_array_length(snapshot) not between 1 and 5000 then raise exception using errcode='22023',message='invalid departure manifest';end if;
 new.manifest:=snapshot;new.reason:=btrim(new.reason);new.created_at:=clock_timestamp();return new;
end $body$;
revoke all on function private.prepare_delivery_departure() from public,anon,authenticated;
create trigger prepare_delivery_departure before insert on public.delivery_departures for each row execute function private.prepare_delivery_departure();
create view public.delivery_run_state with(security_invoker=true) as
select r.id,r.zone_id,r.label,r.starts_at,r.ends_at,case when d.id is not null then 'partie'::text else r.status end as status,
 r.request_key,r.created_at,d.created_at as departed_at
from public.delivery_runs r left join public.delivery_departures d on d.run_id=r.id
where exists(select 1 from public.staff_access where role='operations');
revoke all on public.delivery_run_state from public,anon,authenticated;
grant select on public.delivery_run_state to authenticated;
commit;
