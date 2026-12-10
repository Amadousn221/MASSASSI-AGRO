-- DEV-08E candidate: delivery ledger, incidents and complete-only closure.
begin;
create table public.delivery_events (
 id uuid primary key default gen_random_uuid(),
 run_id uuid not null references public.delivery_departures(run_id) on delete restrict,
 order_id uuid not null references public.confirmed_orders(id) on delete restrict,
 packaging_id uuid not null references public.catalog_packagings(id) on delete restrict,
 action text not null check(action in ('delivered','incident')),
 quantity integer not null check((action='delivered' and quantity between 1 and 999999) or (action='incident' and quantity=0)),
 reason text not null check(char_length(btrim(reason)) between 1 and 300),
 event_seq bigint not null check(event_seq>0),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 unique(run_id,order_id,packaging_id,event_seq),
 unique(created_by,request_key)
);
create table public.delivery_closures (
 id uuid primary key default gen_random_uuid(),
 run_id uuid not null unique references public.delivery_departures(run_id) on delete restrict,
 reason text not null check(char_length(btrim(reason)) between 1 and 300),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 unique(created_by,request_key)
);
alter table public.delivery_events enable row level security;
alter table public.delivery_closures enable row level security;
revoke all on public.delivery_events,public.delivery_closures from public,anon,authenticated;
grant select on public.delivery_events,public.delivery_closures to authenticated;
grant insert(run_id,order_id,packaging_id,action,quantity,reason,request_key) on public.delivery_events to authenticated;
grant insert(run_id,reason,request_key) on public.delivery_closures to authenticated;
create policy delivery_events_read_ops on public.delivery_events for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy delivery_events_insert_ops on public.delivery_events for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create policy delivery_closures_read_ops on public.delivery_closures for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy delivery_closures_insert_ops on public.delivery_closures for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create function private.prepare_delivery_event() returns trigger
language plpgsql volatile security invoker set search_path='' as $body$
declare line jsonb; prior record; ceiling integer;
begin
 if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied';end if;
 if current_setting('transaction_isolation')<>'read committed' then raise exception using errcode='25001',message='read committed required';end if;
 perform pg_catalog.pg_advisory_xact_lock(771028,8);
 if exists(select 1 from public.delivery_closures where run_id=new.run_id) then raise exception using errcode='22023',message='run closed';end if;
 select item.value into line from public.delivery_departures d cross join lateral jsonb_array_elements(d.manifest) item(value)
 where d.run_id=new.run_id and item.value->>'order_id'=new.order_id::text and item.value->>'packaging_id'=new.packaging_id::text;
 if not found then raise exception using errcode='22023',message='line absent from departure manifest';end if;
 ceiling:=least((line->>'ordered_quantity')::integer,(line->>'dispatched_quantity')::integer);
 select coalesce(max(event_seq),0) as seq,coalesce(sum(quantity) filter(where action='delivered'),0) as delivered
 into prior from public.delivery_events where run_id=new.run_id and order_id=new.order_id and packaging_id=new.packaging_id;
 if new.action is null or new.action not in ('delivered','incident') or new.quantity is null
 or (new.action='delivered' and (new.quantity<1 or prior.delivered+new.quantity>ceiling))
 or (new.action='incident' and (new.quantity<>0 or prior.delivered>=ceiling)) then
   raise exception using errcode='22023',message='invalid delivery event or quantity';
 end if;
 new.event_seq:=prior.seq+1;new.reason:=btrim(new.reason);new.created_at:=clock_timestamp();return new;
end $body$;
revoke all on function private.prepare_delivery_event() from public,anon,authenticated;
create trigger prepare_delivery_event before insert on public.delivery_events for each row execute function private.prepare_delivery_event();
create view public.delivery_progress_lines with(security_invoker=true) as
select d.run_id,(line.item->>'order_id')::uuid as order_id,(line.item->>'packaging_id')::uuid as packaging_id,
 line.item->>'product_name' as product_name,line.item->>'packaging_label' as packaging_label,
 line.item->>'unit_code' as unit_code,(line.item->>'pack_quantity')::numeric as pack_quantity,
 (line.item->>'dispatched_quantity')::integer as dispatched_quantity,
 coalesce(e.delivered,0)::bigint as delivered_quantity,
 (line.item->>'dispatched_quantity')::bigint-coalesce(e.delivered,0) as remaining_quantity,
 coalesce(e.incidents,0)::bigint as incident_count
from public.delivery_departures d cross join lateral jsonb_array_elements(d.manifest) line(item)
left join (select run_id,order_id,packaging_id,sum(quantity) filter(where action='delivered') as delivered,count(*) filter(where action='incident') as incidents
 from public.delivery_events group by run_id,order_id,packaging_id) e
 on e.run_id=d.run_id and e.order_id=(line.item->>'order_id')::uuid and e.packaging_id=(line.item->>'packaging_id')::uuid
where exists(select 1 from public.staff_access where role='operations');
revoke all on public.delivery_progress_lines from public,anon,authenticated;
grant select on public.delivery_progress_lines to authenticated;
create function private.prepare_delivery_closure() returns trigger
language plpgsql volatile security invoker set search_path='' as $body$
begin
 if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied';end if;
 if current_setting('transaction_isolation')<>'read committed' then raise exception using errcode='25001',message='read committed required';end if;
 perform pg_catalog.pg_advisory_xact_lock(771028,8);
 if exists(select 1 from public.delivery_closures where run_id=new.run_id)
 or not exists(select 1 from public.delivery_progress_lines where run_id=new.run_id)
 or exists(select 1 from public.delivery_progress_lines where run_id=new.run_id and remaining_quantity<>0) then
   raise exception using errcode='22023',message='run not fully delivered or already closed';
 end if;
 new.reason:=btrim(new.reason);new.created_at:=clock_timestamp();return new;
end $body$;
revoke all on function private.prepare_delivery_closure() from public,anon,authenticated;
create trigger prepare_delivery_closure before insert on public.delivery_closures for each row execute function private.prepare_delivery_closure();
create or replace view public.delivery_run_state with(security_invoker=true) as
select r.id,r.zone_id,r.label,r.starts_at,r.ends_at,
 case when c.id is not null then 'cloturee'::text when d.id is not null then 'partie'::text else r.status end as status,
 r.request_key,r.created_at,d.created_at as departed_at,c.created_at as closed_at
from public.delivery_runs r left join public.delivery_departures d on d.run_id=r.id
left join public.delivery_closures c on c.run_id=r.id
where exists(select 1 from public.staff_access where role='operations');
commit;
