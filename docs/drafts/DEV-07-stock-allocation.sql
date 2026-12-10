-- Local candidate: unified immutable ledger, no writes on historical stock_losses.
begin;
revoke insert(receipt_id,quantity,reason,request_key) on public.stock_losses from authenticated;
drop policy stock_losses_insert_ops on public.stock_losses;
create table public.stock_events (
 id uuid primary key default gen_random_uuid(),
 receipt_id uuid not null references public.purchase_receipts(id) on delete restrict,
 order_id uuid references public.confirmed_orders(id) on delete restrict,
 packaging_id uuid not null references public.catalog_packagings(id) on delete restrict,
 action text not null check(action in ('loss','reserve','release','dispatch')),
 quantity integer not null check(quantity between 1 and 999999),
 reason text not null check(char_length(btrim(reason)) between 1 and 300),
 lot_seq bigint not null check(lot_seq>0),
 line_seq bigint check(line_seq>0),
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 check((action='loss' and order_id is null and line_seq is null) or (action<>'loss' and order_id is not null and line_seq is not null)),
 unique(receipt_id,lot_seq),
 unique(order_id,packaging_id,line_seq),
 unique(created_by,request_key)
);
alter table public.stock_events enable row level security;
revoke all on public.stock_events from public,anon,authenticated;
grant select on public.stock_events to authenticated;
grant insert(receipt_id,order_id,action,quantity,reason,request_key) on public.stock_events to authenticated;
create policy stock_events_read_ops on public.stock_events for select to authenticated
 using(exists(select 1 from public.staff_access where role='operations'));
create policy stock_events_insert_ops on public.stock_events for insert to authenticated
 with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create function private.prepare_stock_event() returns trigger
language plpgsql security invoker set search_path='' as $body$
declare
 lot record; line jsonb; prior record; ordered integer; line_prior record;
 legacy_loss bigint; physical bigint; reserved bigint; pair_reserved bigint;
begin
 if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied';end if;
 if new.quantity is null or new.quantity not between 1 and 999999 or new.action is null or new.action not in ('loss','reserve','release','dispatch') then raise exception using errcode='22023',message='invalid movement';end if;
 select r.accepted_quantity,p.packaging_id,p.unit_code,p.pack_quantity into lot
 from public.purchase_receipts r join public.recorded_purchases p on p.id=r.purchase_id
 where r.id=new.receipt_id and r.accepted_quantity>0;
 if not found then raise exception using errcode='22023',message='lot unavailable';end if;
 if exists(select 1 from public.stock_losses where created_by=new.created_by and request_key=new.request_key) then raise exception using errcode='23505',message='historical loss key already used';end if;
 new.packaging_id:=lot.packaging_id;
 if new.action='loss' then
   if new.order_id is not null then raise exception using errcode='22023',message='loss must not have order';end if;
   new.line_seq:=null;
 else
   select item.value into line
   from public.confirmed_orders o join public.order_offers f on f.id=o.offer_id
   cross join lateral jsonb_array_elements(f.snapshot_items) item(value)
   where o.id=new.order_id and item.value->>'packaging_id'=lot.packaging_id::text;
   if not found or (line->>'unit') is distinct from lot.unit_code or (line->>'pack_quantity')::numeric is distinct from lot.pack_quantity then
     raise exception using errcode='22023',message='confirmed line or matching packaging unavailable';
   end if;
   ordered:=(line->>'quantity')::integer;
 end if;
 -- Historic losses are immutable, with API insert revoked by this migration.
 select coalesce(sum(quantity),0) into legacy_loss from public.stock_losses where receipt_id=new.receipt_id;
 -- Both sequence and balances use the SAME statement snapshot per dimension.
 select coalesce(max(lot_seq),0) as seq,
   coalesce(sum(quantity) filter(where action in ('loss','dispatch')),0) as removed,
   coalesce(sum(case when action='reserve' then quantity when action in ('release','dispatch') then -quantity else 0 end),0) as reserved,
   coalesce(sum(case when order_id=new.order_id and action='reserve' then quantity when order_id=new.order_id and action in ('release','dispatch') then -quantity else 0 end),0) as pair_reserved
 into prior from public.stock_events where receipt_id=new.receipt_id;
 physical:=lot.accepted_quantity-legacy_loss-prior.removed;
 reserved:=prior.reserved;pair_reserved:=prior.pair_reserved;
 new.lot_seq:=prior.seq+1;
 if new.action in ('loss','reserve') and new.quantity>physical-reserved then raise exception using errcode='22023',message='insufficient unreserved stock';end if;
 if new.action in ('release','dispatch') and new.quantity>pair_reserved then raise exception using errcode='22023',message='insufficient allocated stock';end if;
 if new.action<>'loss' then
   select coalesce(max(line_seq),0) as seq,
     coalesce(sum(case when action='reserve' then quantity when action='release' then -quantity else 0 end),0) as allocated
   into line_prior from public.stock_events where order_id=new.order_id and packaging_id=new.packaging_id;
   if new.action='reserve' and line_prior.allocated+new.quantity>ordered then raise exception using errcode='22023',message='allocation exceeds confirmed quantity';end if;
   new.line_seq:=line_prior.seq+1;
 end if;
 new.reason:=btrim(new.reason);
 return new;
end $body$;
revoke all on function private.prepare_stock_event() from public,anon,authenticated;
create trigger prepare_stock_event before insert on public.stock_events for each row execute function private.prepare_stock_event();
-- One sequence unique per lot AND per confirmed line. Conflicting snapshots
-- cannot both commit, even for reservations across different lots.
create or replace view public.stock_lot_balances with(security_invoker=true) as
select r.id as receipt_id,r.purchase_id,p.packaging_id,p.packaging_label,p.unit_code,p.pack_quantity,
 r.accepted_quantity,(coalesce(l.lost,0)+coalesce(e.lost,0))::bigint as lost_quantity,
 (r.accepted_quantity-coalesce(l.lost,0)-coalesce(e.lost,0)-coalesce(e.dispatched,0))::bigint as physical_quantity,r.created_at,
 coalesce(e.reserved,0)::bigint as reserved_quantity,
 (r.accepted_quantity-coalesce(l.lost,0)-coalesce(e.lost,0)-coalesce(e.dispatched,0)-coalesce(e.reserved,0))::bigint as available_quantity,
 coalesce(e.dispatched,0)::bigint as dispatched_quantity
from public.purchase_receipts r join public.recorded_purchases p on p.id=r.purchase_id
left join (select receipt_id,sum(quantity) as lost from public.stock_losses group by receipt_id) l on l.receipt_id=r.id
left join (select receipt_id,sum(quantity) filter(where action='loss') as lost,sum(quantity) filter(where action='dispatch') as dispatched,
 sum(case when action='reserve' then quantity when action in ('release','dispatch') then -quantity else 0 end) as reserved
 from public.stock_events group by receipt_id) e on e.receipt_id=r.id
where r.accepted_quantity>0;
revoke all on public.stock_lot_balances from public,anon,authenticated;
grant select on public.stock_lot_balances to authenticated;
commit;
