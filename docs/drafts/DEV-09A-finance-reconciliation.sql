-- DEV-09A candidate ONLY. Never apply to a live DB. Requires DEV-08 technical closure.
begin;
lock table public.confirmed_orders in share row exclusive mode;
create table public.finance_order_amounts (
 order_id uuid primary key references public.confirmed_orders(id) on delete restrict,
 customer_id uuid not null references public.customers(id) on delete restrict,
 subtotal_xof bigint not null check(subtotal_xof>0),
 fulfillment_fee_xof bigint not null check(fulfillment_fee_xof>=0),
 total_xof bigint generated always as(subtotal_xof+fulfillment_fee_xof) stored,
 confirmed_at timestamptz not null
);
alter table public.finance_order_amounts enable row level security;
revoke all on public.finance_order_amounts from public,anon,authenticated;
grant select on public.finance_order_amounts to authenticated;
create policy finance_amounts_read on public.finance_order_amounts for select to authenticated using(exists(select 1 from public.staff_access where role='finance'));
insert into public.finance_order_amounts(order_id,customer_id,subtotal_xof,fulfillment_fee_xof,confirmed_at)
select o.id,o.customer_id,f.subtotal_xof,f.fulfillment_fee_xof,o.accepted_at
from public.confirmed_orders o join public.order_offers f on f.id=o.offer_id;
create function private.project_finance_order() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if auth.uid() is null or auth.uid() is distinct from new.accepted_by
 or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from public.customer_memberships m join public.customers c on c.id=m.customer_id
 join public.profiles p on p.id=m.user_id
 where m.user_id=auth.uid() and m.customer_id=new.customer_id and m.active and c.active and p.active)
 then raise exception using errcode='42501',message='finance projection forbidden';end if;
 insert into public.finance_order_amounts(order_id,customer_id,subtotal_xof,fulfillment_fee_xof,confirmed_at)
 select new.id,new.customer_id,f.subtotal_xof,f.fulfillment_fee_xof,new.accepted_at from public.order_offers f
 where f.id=new.offer_id and f.customer_id=new.customer_id and f.order_request_id=new.order_request_id;
 if not found then raise exception using errcode='22023',message='finance projection source missing';end if;
 return new;
end $body$;
revoke all on function private.project_finance_order() from public,anon,authenticated;
create trigger project_finance_order after insert on public.confirmed_orders for each row execute function private.project_finance_order();

create table public.finance_payment_events (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.finance_order_amounts(order_id) on delete restrict,
 action text not null check(action in ('receipt','correction')),
 amount_xof bigint not null check(amount_xof between 1 and 1000000000000000),
 method text not null check(method in ('cash','mobile_money','bank_transfer','other')),
 internal_reference text not null unique check(internal_reference ~ '^[A-Z0-9][A-Z0-9_-]{0,79}$'),
 corrects_id uuid references public.finance_payment_events(id) on delete restrict,
 reason text not null check(char_length(btrim(reason)) between 1 and 300),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 check((action='receipt' and corrects_id is null) or (action='correction' and corrects_id is not null)),
 unique(created_by,request_key)
);
create index finance_events_order_idx on public.finance_payment_events(order_id,created_at,id);
create index finance_events_corrects_idx on public.finance_payment_events(corrects_id) where corrects_id is not null;
alter table public.finance_payment_events enable row level security;
revoke all on public.finance_payment_events from public,anon,authenticated;
grant select on public.finance_payment_events to authenticated;
grant insert(order_id,action,amount_xof,method,internal_reference,corrects_id,reason,request_key) on public.finance_payment_events to authenticated;
create policy finance_events_read on public.finance_payment_events for select to authenticated using(exists(select 1 from public.staff_access where role='finance'));
create policy finance_events_insert on public.finance_payment_events for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='finance'));
create function private.prepare_finance_payment() returns trigger
language plpgsql volatile security invoker set search_path='' as $body$
declare due bigint; net numeric; original record; corrected numeric;
begin
 if not exists(select 1 from public.staff_access where role='finance') then raise exception using errcode='42501',message='access denied';end if;
 if current_setting('transaction_isolation')<>'read committed' then raise exception using errcode='25001',message='read committed required';end if;
 -- Distinct lock namespace from logistics; must verify collision absence before integration.
 perform pg_catalog.pg_advisory_xact_lock(771028,9);
 select total_xof into due from public.finance_order_amounts where order_id=new.order_id;
 if not found then raise exception using errcode='22023',message='confirmed order unavailable';end if;
 if new.amount_xof is null or new.amount_xof<1 or new.action is null or new.action not in ('receipt','correction') then
  raise exception using errcode='22023',message='invalid payment event';end if;
 select coalesce(sum(case when action='receipt' then amount_xof else -amount_xof end),0) into net
 from public.finance_payment_events where order_id=new.order_id;
 if new.action='receipt' then
  if new.corrects_id is not null or net+new.amount_xof>due then raise exception using errcode='22023',message='amount exceeds order balance';end if;
 else
  select order_id,action,amount_xof,method into original from public.finance_payment_events where id=new.corrects_id;
  if not found or original.order_id is distinct from new.order_id or original.action is distinct from 'receipt' or original.method is distinct from new.method then raise exception using errcode='22023',message='invalid correction target';end if;
  select coalesce(sum(amount_xof),0) into corrected from public.finance_payment_events where corrects_id=new.corrects_id and action='correction';
  if corrected+new.amount_xof>original.amount_xof or net-new.amount_xof<0 then raise exception using errcode='22023',message='correction exceeds receipt';end if;
 end if;
 new.reason:=btrim(new.reason);new.created_at:=clock_timestamp();return new;
end $body$;
revoke all on function private.prepare_finance_payment() from public,anon,authenticated;
create trigger prepare_finance_payment before insert on public.finance_payment_events for each row execute function private.prepare_finance_payment();
create view public.finance_order_balances with(security_invoker=true) as
select o.order_id,o.customer_id,o.subtotal_xof,o.fulfillment_fee_xof,o.total_xof,o.confirmed_at,
 coalesce(e.receipts,0)::bigint as receipts_xof,coalesce(e.corrections,0)::bigint as corrections_xof,
 (coalesce(e.receipts,0)-coalesce(e.corrections,0))::bigint as reconciled_xof,
 (o.total_xof-coalesce(e.receipts,0)+coalesce(e.corrections,0))::bigint as remaining_xof,
 case when coalesce(e.receipts,0)-coalesce(e.corrections,0)=o.total_xof then 'rapproche'
 when coalesce(e.receipts,0)-coalesce(e.corrections,0)>0 then 'partiel' else 'non_rapproche' end as payment_status
from public.finance_order_amounts o left join (
 select order_id,sum(amount_xof) filter(where action='receipt') as receipts,sum(amount_xof) filter(where action='correction') as corrections
 from public.finance_payment_events group by order_id
)e on e.order_id=o.order_id
where exists(select 1 from public.staff_access where role='finance');
revoke all on public.finance_order_balances from public,anon,authenticated;
grant select on public.finance_order_balances to authenticated;
commit;
