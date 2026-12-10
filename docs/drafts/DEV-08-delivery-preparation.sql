-- DEV-08B preparation projection. Read only, no allocation or delivery.
begin;
create view public.delivery_preparation_lines with(security_invoker=true) as
select a.run_id,a.order_id,(line.item->>'packaging_id')::uuid as packaging_id,
 line.item->>'name' as product_name,line.item->>'packaging_label' as packaging_label,
 line.item->>'unit' as unit_code,(line.item->>'pack_quantity')::numeric as pack_quantity,
 (line.item->>'quantity')::integer as ordered_quantity,
 coalesce(e.reserved,0)::bigint as reserved_quantity,
 coalesce(e.dispatched,0)::bigint as dispatched_quantity,
 ((line.item->>'quantity')::bigint-coalesce(e.dispatched,0)) as remaining_to_dispatch,
 ((line.item->>'quantity')::bigint-coalesce(e.dispatched,0)-coalesce(e.reserved,0)) as remaining_to_reserve
from public.delivery_assignments a
join public.confirmed_orders o on o.id=a.order_id
join public.order_offers f on f.id=o.offer_id
cross join lateral jsonb_array_elements(f.snapshot_items) as line(item)
left join (
 select order_id,packaging_id,
 sum(case when action='reserve' then quantity when action in ('release','dispatch') then -quantity else 0 end) as reserved,
 sum(quantity) filter(where action='dispatch') as dispatched
 from public.stock_events where order_id is not null group by order_id,packaging_id
) e on e.order_id=a.order_id and e.packaging_id=(line.item->>'packaging_id')::uuid
where exists(select 1 from public.staff_access where role='operations');
revoke all on public.delivery_preparation_lines from public,anon,authenticated;
grant select on public.delivery_preparation_lines to authenticated;
commit;
