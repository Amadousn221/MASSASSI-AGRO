-- DEV-09C candidate: exact finance dashboard; invoker only, no writes.
begin;
create function public.finance_dashboard(p_start date,p_end date) returns jsonb
language plpgsql stable security invoker set search_path='' as $body$
declare lo timestamptz; hi timestamptz; result jsonb;
begin
 if not exists(select 1 from public.staff_access where role='finance') then raise exception using errcode='42501',message='access denied';end if;
 if p_start is null or p_end is null or p_start<date '2000-01-01' or p_end>date '2100-12-31' or p_end<p_start or p_end-p_start>365 then
  raise exception using errcode='22023',message='invalid period';end if;
 lo:=p_start::timestamp at time zone 'Africa/Dakar';hi:=(p_end+1)::timestamp at time zone 'Africa/Dakar';
 with cohort as materialized (
  select * from public.finance_order_balances where confirmed_at>=lo and confirmed_at<hi
 ), lines as materialized (
  select e.* from public.finance_line_economics e join cohort c on c.order_id=e.order_id
 ), line_checks as (
  select c.order_id from cohort c left join lines l on l.order_id=c.order_id
  group by c.order_id,c.subtotal_xof
  having count(l.order_id)=0 or coalesce(sum(l.ordered_quantity::numeric*l.unit_price_xof),0)<>c.subtotal_xof
  or count(*) filter(where l.margin_status='incoherent')>0
 ), summary as (
  select count(*) as order_count,coalesce(sum(total_xof),0) as confirmed,
  coalesce(sum(subtotal_xof),0) as goods,coalesce(sum(fulfillment_fee_xof),0) as fees,
  coalesce(sum(reconciled_xof),0) as reconciled,coalesce(sum(remaining_xof),0) as remaining,
  count(*) filter(where payment_status='rapproche') as paid,
  count(*) filter(where payment_status='partiel') as partial,
  count(*) filter(where payment_status='non_rapproche') as unpaid from cohort
 ), margin as (
  select coalesce(sum(dispatched_cost_xof),0) as dispatched_cost,
  coalesce(sum(delivered_value_xof),0) as delivered_value,
  count(*) filter(where delivered_cost_xof is null) as unknown_lines,
  case when count(*) filter(where delivered_cost_xof is null)>0 then null else coalesce(sum(delivered_cost_xof),0) end as delivered_cost,
  case when count(*) filter(where indicative_goods_margin_xof is null)>0 then null else coalesce(sum(indicative_goods_margin_xof),0) end as goods_margin
  from lines
 ), product_groups as (
  select packaging_id,product_name,packaging_label,unit_code,pack_quantity,
   count(*) as line_count,coalesce(sum(delivered_value_xof),0) as value,
   case when count(*) filter(where delivered_cost_xof is null)>0 then null else coalesce(sum(delivered_cost_xof),0) end as cost,
   case when count(*) filter(where indicative_goods_margin_xof is null)>0 then null else coalesce(sum(indicative_goods_margin_xof),0) end as margin,
   count(*) filter(where delivered_cost_xof is null) as unknown_lines
  from lines group by packaging_id,product_name,packaging_label,unit_code,pack_quantity
 ), flows as materialized (
  select action,amount_xof,created_at from public.finance_payment_events where created_at>=lo and created_at<hi
 ), period_flow as (
  select coalesce(sum(amount_xof) filter(where action='receipt'),0) as receipts,
   coalesce(sum(amount_xof) filter(where action='correction'),0) as corrections from flows
 ), buckets as (
  select generate_series(
   case when p_end-p_start<=30 then p_start::timestamp else date_trunc('month',p_start::timestamp) end,
   case when p_end-p_start<=30 then p_end::timestamp else date_trunc('month',p_end::timestamp) end,
   case when p_end-p_start<=30 then interval '1 day' else interval '1 month' end
  )::date as day
 ), confirmed_by_bucket as (
  select case when p_end-p_start<=30 then (confirmed_at at time zone 'Africa/Dakar')::date else date_trunc('month',confirmed_at at time zone 'Africa/Dakar')::date end as day,
   sum(total_xof) as confirmed from cohort group by 1
 ), flow_by_bucket as (
  select case when p_end-p_start<=30 then (created_at at time zone 'Africa/Dakar')::date else date_trunc('month',created_at at time zone 'Africa/Dakar')::date end as day,
   coalesce(sum(amount_xof) filter(where action='receipt'),0) as receipts,coalesce(sum(amount_xof) filter(where action='correction'),0) as corrections
  from flows group by 1
 )
 select jsonb_build_object(
  'start',p_start,'end',p_end,'timezone','Africa/Dakar','basis','confirmation_cohort_current',
  'integrity_ok',not exists(select 1 from line_checks),
  'cohort',jsonb_build_object('order_count',s.order_count::text,'confirmed_xof',s.confirmed::text,'goods_xof',s.goods::text,'fees_xof',s.fees::text,'reconciled_xof',s.reconciled::text,'remaining_xof',s.remaining::text,'paid',s.paid::text,'partial',s.partial::text,'unpaid',s.unpaid::text),
  'economics',jsonb_build_object('dispatched_cost_xof',m.dispatched_cost::text,'delivered_value_xof',m.delivered_value::text,'delivered_cost_xof',m.delivered_cost::text,'goods_margin_xof',m.goods_margin::text,'unknown_lines',m.unknown_lines::text),
  'flow',jsonb_build_object('receipts_xof',f.receipts::text,'corrections_xof',f.corrections::text,'net_xof',(f.receipts-f.corrections)::text),
  'granularity',case when p_end-p_start<=30 then 'day' else 'month' end,
  'series',(select coalesce(jsonb_agg(jsonb_build_object('date',b.day,'confirmed_xof',coalesce(c.confirmed,0)::text,'receipts_xof',coalesce(a.receipts,0)::text,'corrections_xof',coalesce(a.corrections,0)::text) order by b.day),'[]'::jsonb) from buckets b left join confirmed_by_bucket c using(day) left join flow_by_bucket a using(day)),
  'product_count',(select count(*)::text from product_groups),
  'products',case when (select count(*) from product_groups)>200 then null else (select coalesce(jsonb_agg(jsonb_build_object('packaging_id',packaging_id,'product_name',product_name,'packaging_label',packaging_label,'unit_code',unit_code,'pack_quantity',pack_quantity::text,'line_count',line_count::text,'delivered_value_xof',value::text,'delivered_cost_xof',cost::text,'goods_margin_xof',margin::text,'unknown_lines',unknown_lines::text) order by value desc,product_name,packaging_label,packaging_id,unit_code,pack_quantity),'[]'::jsonb) from product_groups) end
 ) into result from summary s cross join margin m cross join period_flow f;
 if not coalesce((result->>'integrity_ok')::boolean,false) then raise exception using errcode='22023',message='incomplete economics projection';end if;
 return result;
end $body$;
revoke all on function public.finance_dashboard(date,date) from public,anon,authenticated;
grant execute on function public.finance_dashboard(date,date) to authenticated;
commit;
