-- DEV-08C: append-only withdrawal, reassignment, restoration; draft runs only.
begin;
create table public.delivery_assignment_changes (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.delivery_assignments(order_id) on delete restrict,
 from_run_id uuid references public.delivery_runs(id) on delete restrict,
 to_run_id uuid references public.delivery_runs(id) on delete restrict,
 prior_seq bigint not null check(prior_seq between 0 and 2147483646),
 event_seq bigint not null check(event_seq=prior_seq+1),
 reason text not null check(char_length(btrim(reason)) between 1 and 300),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 check(from_run_id is distinct from to_run_id),
 unique(order_id,event_seq),
 unique(created_by,request_key)
);
alter table public.delivery_assignment_changes enable row level security;
revoke all on public.delivery_assignment_changes from public,anon,authenticated;
grant select on public.delivery_assignment_changes to authenticated;
grant insert(order_id,from_run_id,to_run_id,prior_seq,reason,request_key) on public.delivery_assignment_changes to authenticated;
create policy assignment_changes_read_ops on public.delivery_assignment_changes for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy assignment_changes_insert_ops on public.delivery_assignment_changes for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create function private.prepare_assignment_change() returns trigger
language plpgsql security invoker set search_path='' as $body$
declare original uuid; prior record; active_run uuid; seq bigint;
begin
 if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied'; end if;
 select run_id into original from public.delivery_assignments where order_id=new.order_id;
 if not found then raise exception using errcode='22023',message='initial assignment required'; end if;
 select event_seq,to_run_id into prior from public.delivery_assignment_changes where order_id=new.order_id order by event_seq desc limit 1;
 if found then seq:=prior.event_seq;active_run:=prior.to_run_id;else seq:=0;active_run:=original;end if;
 if new.prior_seq is distinct from seq or new.from_run_id is distinct from active_run or new.from_run_id is not distinct from new.to_run_id then
   raise exception using errcode='22023',message='stale or invalid assignment';
 end if;
 if (active_run is not null and not exists(select 1 from public.delivery_runs where id=active_run and status='brouillon'))
 or (new.to_run_id is not null and not exists(select 1 from public.delivery_runs where id=new.to_run_id and status='brouillon')) then
   raise exception using errcode='22023',message='draft run required';
 end if;
 new.event_seq:=seq+1;new.reason:=btrim(new.reason);return new;
end $body$;
revoke all on function private.prepare_assignment_change() from public,anon,authenticated;
create trigger prepare_assignment_change before insert on public.delivery_assignment_changes for each row execute function private.prepare_assignment_change();
-- The same predecessor generates the same unique sequence even for stale concurrent snapshots.
create view public.delivery_assignment_state with(security_invoker=true) as
select a.id,case when c.event_seq is null then a.run_id else c.to_run_id end as run_id,
 a.order_id,a.request_key,coalesce(c.created_at,a.created_at) as created_at,coalesce(c.event_seq,0)::bigint as revision
from public.delivery_assignments a
left join lateral(select event_seq,to_run_id,created_at from public.delivery_assignment_changes where order_id=a.order_id order by event_seq desc limit 1)c on true
where exists(select 1 from public.staff_access where role='operations');
revoke all on public.delivery_assignment_state from public,anon,authenticated;
grant select on public.delivery_assignment_state to authenticated;
create or replace view public.delivery_preparation_lines with(security_invoker=true) as
select a.run_id,a.order_id,(line.item->>'packaging_id')::uuid as packaging_id,
 line.item->>'name' as product_name,line.item->>'packaging_label' as packaging_label,
 line.item->>'unit' as unit_code,(line.item->>'pack_quantity')::numeric as pack_quantity,
 (line.item->>'quantity')::integer as ordered_quantity,
 coalesce(e.reserved,0)::bigint as reserved_quantity,
 coalesce(e.dispatched,0)::bigint as dispatched_quantity,
 ((line.item->>'quantity')::bigint-coalesce(e.dispatched,0)) as remaining_to_dispatch,
 ((line.item->>'quantity')::bigint-coalesce(e.dispatched,0)-coalesce(e.reserved,0)) as remaining_to_reserve
from public.delivery_assignment_state a
join public.confirmed_orders o on o.id=a.order_id
join public.order_offers f on f.id=o.offer_id
cross join lateral jsonb_array_elements(f.snapshot_items) as line(item)
left join (
 select order_id,packaging_id,
 sum(case when action='reserve' then quantity when action in ('release','dispatch') then -quantity else 0 end) as reserved,
 sum(quantity) filter(where action='dispatch') as dispatched
 from public.stock_events where order_id is not null group by order_id,packaging_id
) e on e.order_id=a.order_id and e.packaging_id=(line.item->>'packaging_id')::uuid
where a.run_id is not null and exists(select 1 from public.staff_access where role='operations');
commit;
