-- DEV-09D candidate: minimal customer-only payment state. No external payments.
begin;
lock table public.confirmed_orders,public.finance_payment_events,public.finance_order_amounts in share row exclusive mode;
create table public.customer_payment_balances (
 order_id uuid primary key references public.confirmed_orders(id) on delete restrict,
 total_xof bigint not null check(total_xof>0),
 reconciled_xof bigint not null default 0 check(reconciled_xof>=0 and reconciled_xof<=total_xof),
 remaining_xof bigint generated always as(total_xof-reconciled_xof) stored
);
alter table public.customer_payment_balances enable row level security;
revoke all on public.customer_payment_balances from public,anon,authenticated;
grant select on public.customer_payment_balances to authenticated;
create policy customer_payment_read_member on public.customer_payment_balances for select to authenticated using(
 not coalesce((select auth.jwt()->>'is_anonymous')='true',false)
 and exists(select 1 from public.confirmed_orders o join public.customers c on c.id=o.customer_id where o.id=customer_payment_balances.order_id)
);
insert into public.customer_payment_balances(order_id,total_xof,reconciled_xof)
select f.order_id,f.total_xof,coalesce(e.net,0)::bigint
from public.finance_order_amounts f left join (
 select order_id,sum(case when action='receipt' then amount_xof else -amount_xof end) as net from public.finance_payment_events group by order_id
)e on e.order_id=f.order_id;
do $body$ begin
 if (select count(*) from public.customer_payment_balances)<>(select count(*) from public.confirmed_orders) then raise exception 'customer balance backfill incomplete';end if;
end $body$;
create function private.project_customer_payment_confirmation() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if auth.uid() is null or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from public.confirmed_orders o join public.customer_memberships m on m.customer_id=o.customer_id
 join public.customers c on c.id=o.customer_id join public.profiles p on p.id=m.user_id
 where o.id=new.order_id and o.customer_id=new.customer_id and o.accepted_by=auth.uid() and m.user_id=auth.uid() and m.active and c.active and p.active)
 then raise exception using errcode='42501',message='customer payment projection forbidden';end if;
 insert into public.customer_payment_balances(order_id,total_xof) values(new.order_id,new.total_xof);
 return new;
end $body$;
revoke all on function private.project_customer_payment_confirmation() from public,anon,authenticated;
create trigger project_customer_payment_confirmation after insert on public.finance_order_amounts for each row execute function private.project_customer_payment_confirmation();
create function private.project_customer_payment_event() returns trigger
language plpgsql security definer set search_path='' as $body$
begin
 if auth.uid() is null or auth.uid() is distinct from new.created_by or (auth.jwt()->>'aal') is distinct from 'aal2'
 or coalesce(auth.jwt()->>'is_anonymous'='true',false)
 or not exists(select 1 from private.staff_roles r join public.profiles p on p.id=r.user_id where r.user_id=auth.uid() and r.role='finance' and r.active and p.active)
 then raise exception using errcode='42501',message='customer payment projection forbidden';end if;
 update public.customer_payment_balances
 set reconciled_xof=reconciled_xof+case when new.action='receipt' then new.amount_xof else -new.amount_xof end
 where order_id=new.order_id;
 if not found then raise exception using errcode='22023',message='customer payment projection missing';end if;
 return new;
end $body$;
revoke all on function private.project_customer_payment_event() from public,anon,authenticated;
create trigger project_customer_payment_event after insert on public.finance_payment_events for each row execute function private.project_customer_payment_event();
commit;
