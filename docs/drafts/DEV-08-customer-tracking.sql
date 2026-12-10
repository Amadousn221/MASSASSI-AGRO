-- DEV-08F candidate: customer-only minimal projection, no internal manifest access.
begin;
-- Freeze source writes while initializing the projection and attaching triggers.
lock table public.delivery_departures,public.delivery_events in share row exclusive mode;
create table public.customer_delivery_tracking (
 order_id uuid not null references public.confirmed_orders(id) on delete restrict,
 packaging_id uuid not null references public.catalog_packagings(id) on delete restrict,
 dispatched_quantity integer not null check(dispatched_quantity between 1 and 999999),
 delivered_quantity integer not null default 0 check(delivered_quantity between 0 and dispatched_quantity),
 departed_at timestamptz not null,
 last_delivery_at timestamptz,
 primary key(order_id,packaging_id),
 check((delivered_quantity=0 and last_delivery_at is null) or (delivered_quantity>0 and last_delivery_at is not null and last_delivery_at>=departed_at))
);
alter table public.customer_delivery_tracking enable row level security;
revoke all on public.customer_delivery_tracking from public,anon,authenticated;
grant select on public.customer_delivery_tracking to authenticated;
create policy tracking_read_member on public.customer_delivery_tracking for select to authenticated using(
 not coalesce((select auth.jwt()->>'is_anonymous')='true',false)
 and exists(select 1 from public.confirmed_orders o join public.customers c on c.id=o.customer_id where o.id=customer_delivery_tracking.order_id)
);
insert into public.customer_delivery_tracking(order_id,packaging_id,dispatched_quantity,delivered_quantity,departed_at,last_delivery_at)
select (item.value->>'order_id')::uuid,(item.value->>'packaging_id')::uuid,
 (item.value->>'dispatched_quantity')::integer,coalesce(e.delivered,0)::integer,d.created_at,e.last_delivery
from public.delivery_departures d cross join lateral jsonb_array_elements(d.manifest) item(value)
left join lateral (
 select sum(quantity)::bigint as delivered,max(created_at) as last_delivery
 from public.delivery_events ev where ev.run_id=d.run_id and ev.order_id=(item.value->>'order_id')::uuid
 and ev.packaging_id=(item.value->>'packaging_id')::uuid and ev.action='delivered'
)e on true;
-- The projection grants no direct writes even to operations. Private trigger-only
-- functions update it in the same transaction as a validated source event.
create function private.project_customer_departure() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if auth.uid() is null or auth.uid() is distinct from new.created_by or (auth.jwt()->>'aal') is distinct from 'aal2'
 or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from private.staff_roles r join public.profiles p on p.id=r.user_id where r.user_id=auth.uid() and r.role='operations' and r.active and p.active) then
   raise exception using errcode='42501',message='tracking projection forbidden';
 end if;
 insert into public.customer_delivery_tracking(order_id,packaging_id,dispatched_quantity,departed_at)
 select (item.value->>'order_id')::uuid,(item.value->>'packaging_id')::uuid,(item.value->>'dispatched_quantity')::integer,new.created_at
 from jsonb_array_elements(new.manifest) item(value);
 return new;
end $body$;
revoke all on function private.project_customer_departure() from public,anon,authenticated;
create trigger project_customer_departure after insert on public.delivery_departures for each row execute function private.project_customer_departure();
create function private.project_customer_delivery() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if auth.uid() is null or auth.uid() is distinct from new.created_by or (auth.jwt()->>'aal') is distinct from 'aal2'
 or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from private.staff_roles r join public.profiles p on p.id=r.user_id where r.user_id=auth.uid() and r.role='operations' and r.active and p.active) then
   raise exception using errcode='42501',message='tracking projection forbidden';
 end if;
 if new.action='delivered' then
   update public.customer_delivery_tracking set delivered_quantity=delivered_quantity+new.quantity,last_delivery_at=new.created_at
   where order_id=new.order_id and packaging_id=new.packaging_id;
   if not found then raise exception using errcode='22023',message='tracking line missing';end if;
 end if;
 return new;
end $body$;
revoke all on function private.project_customer_delivery() from public,anon,authenticated;
create trigger project_customer_delivery after insert on public.delivery_events for each row execute function private.project_customer_delivery();
commit;
