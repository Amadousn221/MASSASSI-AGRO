-- Local candidate: recording an externally agreed purchase, never sending it.
begin;
create table public.recorded_purchases (
  id uuid primary key default gen_random_uuid(),
  intention_id uuid not null unique references public.purchase_intentions(id) on delete restrict,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  packaging_id uuid not null references public.catalog_packagings(id) on delete restrict,
  packaging_label text not null,
  unit_code text not null,
  pack_quantity numeric(12,3) not null check(pack_quantity>0),
  quantity integer not null check(quantity between 1 and 999999),
  unit_cost_xof bigint not null check(unit_cost_xof between 1 and 1000000000),
  total_cost_xof bigint generated always as (quantity::bigint * unit_cost_xof) stored,
  external_reference text not null check(char_length(btrim(external_reference)) between 1 and 120),
  request_key uuid not null,
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique(supplier_id,external_reference),
  unique(created_by,request_key)
);
create table public.purchase_receipts (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.recorded_purchases(id) on delete restrict,
  accepted_quantity integer not null check(accepted_quantity between 0 and 999999),
  rejected_quantity integer not null check(rejected_quantity between 0 and 999999),
  rejection_reason text check(rejection_reason is null or char_length(btrim(rejection_reason)) between 1 and 300),
  receipt_seq integer not null check(receipt_seq>0),
  cumulative_accounted integer not null check(cumulative_accounted between 1 and 999999),
  request_key uuid not null,
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  check(accepted_quantity+rejected_quantity>0),
  check((rejected_quantity>0)=(rejection_reason is not null)),
  unique(purchase_id,receipt_seq),
  unique(created_by,request_key)
);
alter table public.recorded_purchases enable row level security;
alter table public.purchase_receipts enable row level security;
revoke all on public.recorded_purchases,public.purchase_receipts from public,anon,authenticated;
grant select on public.recorded_purchases,public.purchase_receipts to authenticated;
grant insert(intention_id,unit_cost_xof,external_reference,request_key) on public.recorded_purchases to authenticated;
grant insert(purchase_id,accepted_quantity,rejected_quantity,rejection_reason,request_key) on public.purchase_receipts to authenticated;
create policy purchases_read_ops on public.recorded_purchases for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy purchases_insert_ops on public.recorded_purchases for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create policy receipts_read_ops on public.purchase_receipts for select to authenticated using(exists(select 1 from public.staff_access where role='operations'));
create policy receipts_insert_ops on public.purchase_receipts for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));

create function private.snapshot_recorded_purchase() returns trigger
language plpgsql security invoker set search_path='' as $body$
declare source record;
begin
  if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied'; end if;
  select i.supplier_id,i.packaging_id,i.quantity,p.label,p.unit_code,p.quantity as pack_quantity
  into source from public.purchase_intentions i
  join public.suppliers s on s.id=i.supplier_id and s.active
  join public.catalog_packagings p on p.id=i.packaging_id
  where i.id=new.intention_id and p.availability<>'indisponible';
  if not found then raise exception using errcode='22023',message='intention unavailable'; end if;
  new.supplier_id:=source.supplier_id;new.packaging_id:=source.packaging_id;
  new.quantity:=source.quantity;new.packaging_label:=source.label;
  new.unit_code:=source.unit_code;new.pack_quantity:=source.pack_quantity;
  new.external_reference:=btrim(new.external_reference);
  return new;
end $body$;
revoke all on function private.snapshot_recorded_purchase() from public,anon,authenticated;
create trigger snapshot_recorded_purchase before insert on public.recorded_purchases for each row execute function private.snapshot_recorded_purchase();

create function private.sequence_purchase_receipt() returns trigger
language plpgsql security invoker set search_path='' as $body$
declare bought integer; prior_seq integer; prior_total integer;
begin
  if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied'; end if;
  select quantity into bought from public.recorded_purchases where id=new.purchase_id;
  if not found then raise exception using errcode='22023',message='purchase unavailable'; end if;
  if new.accepted_quantity is null or new.rejected_quantity is null or new.accepted_quantity<0 or new.rejected_quantity<0
     or new.accepted_quantity::bigint+new.rejected_quantity not between 1 and bought then
    raise exception using errcode='22023',message='invalid receipt quantity';
  end if;
  select receipt_seq,cumulative_accounted into prior_seq,prior_total
  from public.purchase_receipts where purchase_id=new.purchase_id order by receipt_seq desc limit 1;
  if coalesce(prior_total,0)::bigint+new.accepted_quantity+new.rejected_quantity>bought then
    raise exception using errcode='22023',message='receipt exceeds purchase';
  end if;
  -- Two transactions seeing the same predecessor compute the same sequence.
  -- The unique constraint rejects one, even with an older transaction snapshot.
  new.receipt_seq:=coalesce(prior_seq,0)+1;
  new.cumulative_accounted:=coalesce(prior_total,0)+new.accepted_quantity+new.rejected_quantity;
  return new;
end $body$;
revoke all on function private.sequence_purchase_receipt() from public,anon,authenticated;
create trigger sequence_purchase_receipt before insert on public.purchase_receipts for each row execute function private.sequence_purchase_receipt();

create view public.purchase_receipt_summary with(security_invoker=true) as
select p.id as purchase_id,p.packaging_id,p.quantity as purchased_quantity,
 coalesce(sum(r.accepted_quantity),0)::bigint as accepted_quantity,
 coalesce(sum(r.rejected_quantity),0)::bigint as rejected_quantity,
 p.quantity-coalesce(sum(r.accepted_quantity+r.rejected_quantity),0) as remaining_quantity
from public.recorded_purchases p left join public.purchase_receipts r on r.purchase_id=p.id
group by p.id,p.packaging_id,p.quantity;
revoke all on public.purchase_receipt_summary from public,anon,authenticated;
grant select on public.purchase_receipt_summary to authenticated;
-- Cumulative accepted receipts are NOT available stock. No outbound/reservation yet.
commit;
