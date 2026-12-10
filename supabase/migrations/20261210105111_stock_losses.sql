-- Candidate: physical stock from accepted receipts minus recorded losses only.
-- No reservation, outbound shipment, return, stock correction or public availability.
begin;
create table public.stock_losses (
  id uuid primary key default gen_random_uuid(),
  receipt_id uuid not null references public.purchase_receipts(id) on delete restrict,
  quantity integer not null check(quantity between 1 and 999999),
  reason text not null check(char_length(btrim(reason)) between 1 and 300),
  loss_seq integer not null check(loss_seq>0),
  cumulative_loss integer not null check(cumulative_loss between 1 and 999999),
  request_key uuid not null,
  created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique(receipt_id,loss_seq),
  unique(created_by,request_key)
);
alter table public.stock_losses enable row level security;
revoke all on public.stock_losses from public,anon,authenticated;
grant select on public.stock_losses to authenticated;
grant insert(receipt_id,quantity,reason,request_key) on public.stock_losses to authenticated;
create policy stock_losses_read_ops on public.stock_losses for select to authenticated
  using(exists(select 1 from public.staff_access where role='operations'));
create policy stock_losses_insert_ops on public.stock_losses for insert to authenticated
  with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create function private.sequence_stock_loss() returns trigger
language plpgsql security invoker set search_path='' as $body$
declare accepted integer; prior_seq integer; prior_loss integer;
begin
  if not exists(select 1 from public.staff_access where role='operations') then
    raise exception using errcode='42501',message='access denied';
  end if;
  select accepted_quantity into accepted from public.purchase_receipts where id=new.receipt_id;
  if not found or accepted=0 then raise exception using errcode='22023',message='lot unavailable';end if;
  if new.quantity is null or new.quantity<1 or new.quantity>accepted then
    raise exception using errcode='22023',message='invalid loss quantity';
  end if;
  select loss_seq,cumulative_loss into prior_seq,prior_loss
  from public.stock_losses where receipt_id=new.receipt_id order by loss_seq desc limit 1;
  if coalesce(prior_loss,0)::bigint+new.quantity>accepted then
    raise exception using errcode='22023',message='loss exceeds lot';
  end if;
  new.loss_seq:=coalesce(prior_seq,0)+1;
  new.cumulative_loss:=coalesce(prior_loss,0)+new.quantity;
  new.reason:=btrim(new.reason);
  return new;
end $body$;
revoke all on function private.sequence_stock_loss() from public,anon,authenticated;
create trigger sequence_stock_loss before insert on public.stock_losses for each row execute function private.sequence_stock_loss();
create view public.stock_lot_balances with(security_invoker=true) as
select r.id as receipt_id,r.purchase_id,p.packaging_id,p.packaging_label,p.unit_code,p.pack_quantity,
 r.accepted_quantity,coalesce(sum(l.quantity),0)::bigint as lost_quantity,
 r.accepted_quantity-coalesce(sum(l.quantity),0) as physical_quantity,r.created_at
from public.purchase_receipts r join public.recorded_purchases p on p.id=r.purchase_id
left join public.stock_losses l on l.receipt_id=r.id
where r.accepted_quantity>0
group by r.id,p.id;
revoke all on public.stock_lot_balances from public,anon,authenticated;
grant select on public.stock_lot_balances to authenticated;
commit;
