-- DEV-09B candidate only. Disposable CI review required; not a migration.
begin;
-- Block source writes while creating consistent projections and installing triggers.
lock table public.confirmed_orders,public.stock_events,public.delivery_events in share row exclusive mode;
create table public.finance_order_lines (
 order_id uuid not null references public.confirmed_orders(id) on delete restrict,
 packaging_id uuid not null references public.catalog_packagings(id) on delete restrict,
 product_name text not null,
 packaging_label text not null,
 unit_code text not null,
 pack_quantity numeric not null check(pack_quantity>0),
 ordered_quantity integer not null check(ordered_quantity>0),
 unit_price_xof bigint not null check(unit_price_xof between 1 and 1000000000),
 primary key(order_id,packaging_id)
);
create table public.finance_dispatch_costs (
 stock_event_id uuid primary key references public.stock_events(id) on delete restrict,
 order_id uuid not null,
 packaging_id uuid not null,
 quantity integer not null check(quantity between 1 and 999999),
 unit_cost_xof bigint not null check(unit_cost_xof between 1 and 1000000000),
 cost_xof bigint generated always as(quantity::bigint*unit_cost_xof) stored,
 dispatched_at timestamptz not null,
 foreign key(order_id,packaging_id) references public.finance_order_lines(order_id,packaging_id) on delete restrict
);
create index finance_dispatch_line_idx on public.finance_dispatch_costs(order_id,packaging_id);
create table public.finance_delivered_quantities (
 delivery_event_id uuid primary key references public.delivery_events(id) on delete restrict,
 order_id uuid not null,
 packaging_id uuid not null,
 quantity integer not null check(quantity between 1 and 999999),
 delivered_at timestamptz not null,
 foreign key(order_id,packaging_id) references public.finance_order_lines(order_id,packaging_id) on delete restrict
);
create index finance_delivered_line_idx on public.finance_delivered_quantities(order_id,packaging_id);
alter table public.finance_order_lines enable row level security;
alter table public.finance_dispatch_costs enable row level security;
alter table public.finance_delivered_quantities enable row level security;
revoke all on public.finance_order_lines,public.finance_dispatch_costs,public.finance_delivered_quantities from public,anon,authenticated;
grant select on public.finance_order_lines,public.finance_dispatch_costs,public.finance_delivered_quantities to authenticated;
create policy finance_lines_read on public.finance_order_lines for select to authenticated using(exists(select 1 from public.staff_access where role='finance'));
create policy finance_costs_read on public.finance_dispatch_costs for select to authenticated using(exists(select 1 from public.staff_access where role='finance'));
create policy finance_deliveries_read on public.finance_delivered_quantities for select to authenticated using(exists(select 1 from public.staff_access where role='finance'));

insert into public.finance_order_lines(order_id,packaging_id,product_name,packaging_label,unit_code,pack_quantity,ordered_quantity,unit_price_xof)
select o.id,(item.value->>'packaging_id')::uuid,item.value->>'name',item.value->>'packaging_label',item.value->>'unit',
 (item.value->>'pack_quantity')::numeric,(item.value->>'quantity')::integer,(item.value->>'amount_xof')::bigint
from public.confirmed_orders o join public.order_offers f on f.id=o.offer_id
cross join lateral jsonb_array_elements(f.snapshot_items) item(value);
insert into public.finance_dispatch_costs(stock_event_id,order_id,packaging_id,quantity,unit_cost_xof,dispatched_at)
select e.id,e.order_id,e.packaging_id,e.quantity,p.unit_cost_xof,e.created_at
from public.stock_events e join public.purchase_receipts r on r.id=e.receipt_id
join public.recorded_purchases p on p.id=r.purchase_id
join public.finance_order_lines l on l.order_id=e.order_id and l.packaging_id=e.packaging_id
where e.action='dispatch' and p.packaging_id=l.packaging_id and p.unit_code=l.unit_code and p.pack_quantity=l.pack_quantity;
-- Fail the migration rather than silently skip any source event.
do $body$ begin
 if (select count(*) from public.finance_dispatch_costs)<>(select count(*) from public.stock_events where action='dispatch') then raise exception 'dispatch cost backfill incomplete';end if;
end $body$;
insert into public.finance_delivered_quantities(delivery_event_id,order_id,packaging_id,quantity,delivered_at)
select id,order_id,packaging_id,quantity,created_at from public.delivery_events where action='delivered';

create function private.project_finance_order_lines() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if auth.uid() is null or auth.uid() is distinct from new.accepted_by or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from public.customer_memberships m join public.customers c on c.id=m.customer_id join public.profiles p on p.id=m.user_id
 where m.user_id=auth.uid() and m.customer_id=new.customer_id and m.active and c.active and p.active)
 then raise exception using errcode='42501',message='finance line projection forbidden';end if;
 insert into public.finance_order_lines(order_id,packaging_id,product_name,packaging_label,unit_code,pack_quantity,ordered_quantity,unit_price_xof)
 select new.id,(item.value->>'packaging_id')::uuid,item.value->>'name',item.value->>'packaging_label',item.value->>'unit',
 (item.value->>'pack_quantity')::numeric,(item.value->>'quantity')::integer,(item.value->>'amount_xof')::bigint
 from public.order_offers f cross join lateral jsonb_array_elements(f.snapshot_items) item(value)
 where f.id=new.offer_id and f.customer_id=new.customer_id and f.order_request_id=new.order_request_id;
 if not found then raise exception using errcode='22023',message='finance line source missing';end if;
 return new;
end $body$;
revoke all on function private.project_finance_order_lines() from public,anon,authenticated;
create trigger project_finance_order_lines after insert on public.confirmed_orders for each row execute function private.project_finance_order_lines();

create function private.project_finance_dispatch_cost() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if new.action<>'dispatch' then return new;end if;
 if auth.uid() is null or auth.uid() is distinct from new.created_by or (auth.jwt()->>'aal') is distinct from 'aal2'
 or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from private.staff_roles r join public.profiles p on p.id=r.user_id where r.user_id=auth.uid() and r.role='operations' and r.active and p.active)
 then raise exception using errcode='42501',message='finance dispatch projection forbidden';end if;
 insert into public.finance_dispatch_costs(stock_event_id,order_id,packaging_id,quantity,unit_cost_xof,dispatched_at)
 select new.id,new.order_id,new.packaging_id,new.quantity,p.unit_cost_xof,new.created_at
 from public.purchase_receipts r join public.recorded_purchases p on p.id=r.purchase_id
 join public.finance_order_lines l on l.order_id=new.order_id and l.packaging_id=new.packaging_id
 where r.id=new.receipt_id and p.packaging_id=l.packaging_id and p.unit_code=l.unit_code and p.pack_quantity=l.pack_quantity;
 if not found then raise exception using errcode='22023',message='dispatch cost source missing';end if;
 return new;
end $body$;
revoke all on function private.project_finance_dispatch_cost() from public,anon,authenticated;
create trigger project_finance_dispatch_cost after insert on public.stock_events for each row execute function private.project_finance_dispatch_cost();

create function private.project_finance_delivery_quantity() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if new.action<>'delivered' then return new;end if;
 if auth.uid() is null or auth.uid() is distinct from new.created_by or (auth.jwt()->>'aal') is distinct from 'aal2'
 or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from private.staff_roles r join public.profiles p on p.id=r.user_id where r.user_id=auth.uid() and r.role='operations' and r.active and p.active)
 then raise exception using errcode='42501',message='finance delivery projection forbidden';end if;
 insert into public.finance_delivered_quantities(delivery_event_id,order_id,packaging_id,quantity,delivered_at)
 values(new.id,new.order_id,new.packaging_id,new.quantity,new.created_at);
 return new;
end $body$;
revoke all on function private.project_finance_delivery_quantity() from public,anon,authenticated;
create trigger project_finance_delivery_quantity after insert on public.delivery_events for each row execute function private.project_finance_delivery_quantity();

-- Aggregate dispatch and delivery separately before joining; no multiplicative join.
create view public.finance_line_economics with(security_invoker=true) as
with costs as (
 select order_id,packaging_id,sum(quantity)::bigint as qty,sum(cost_xof)::numeric as cost,
 min(unit_cost_xof) as low,max(unit_cost_xof) as high
 from public.finance_dispatch_costs group by order_id,packaging_id
), deliveries as (
 select order_id,packaging_id,sum(quantity)::bigint as qty
 from public.finance_delivered_quantities group by order_id,packaging_id
), amounts as (
 select l.*,coalesce(c.qty,0)::bigint as dispatched_quantity,coalesce(d.qty,0)::bigint as delivered_quantity,
 coalesce(c.cost,0)::numeric as dispatched_cost_xof,
 (l.unit_price_xof::numeric*coalesce(d.qty,0)) as delivered_value_xof,
 case when coalesce(d.qty,0)>coalesce(c.qty,0) or coalesce(c.qty,0)>l.ordered_quantity then null
 when coalesce(d.qty,0)=0 then 0::numeric
 when d.qty=c.qty then c.cost
 when c.low=c.high then d.qty::numeric*c.low
 else null end as delivered_cost_xof
 from public.finance_order_lines l
 left join costs c using(order_id,packaging_id)
 left join deliveries d using(order_id,packaging_id)
 where exists(select 1 from public.staff_access where role='finance')
)
select a.*,delivered_value_xof-delivered_cost_xof as indicative_goods_margin_xof,
 case when dispatched_quantity>ordered_quantity or delivered_quantity>dispatched_quantity then 'incoherent'
 when delivered_quantity=0 then 'no_delivery'
 when delivered_cost_xof is null then 'ambiguous_cost'
 else 'known_cost' end as margin_status
from amounts a;
revoke all on public.finance_line_economics from public,anon,authenticated;
grant select on public.finance_line_economics to authenticated;
commit;
