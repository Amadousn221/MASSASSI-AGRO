-- Candidate local: immutable operator offer and explicit customer acceptance.
-- No stock reservation, delivery promise, payment or external notification.
begin;
create policy requests_read_ops on public.order_requests for select to authenticated
 using(exists(select 1 from public.staff_access where role='operations'));
create table public.order_offers (
 id uuid primary key default gen_random_uuid(),
 order_request_id uuid not null unique references public.order_requests(id) on delete restrict,
 customer_id uuid not null references public.customers(id) on delete restrict,
 proposed_prices jsonb not null,
 snapshot_items jsonb not null,
 subtotal_xof bigint not null check(subtotal_xof>0),
 fulfillment_fee_xof bigint not null check(fulfillment_fee_xof between 0 and 1000000000),
 total_xof bigint generated always as(subtotal_xof+fulfillment_fee_xof) stored,
 currency text not null default 'XOF' check(currency='XOF'),
 terms text not null check(char_length(btrim(terms)) between 1 and 1000),
 expires_at timestamptz not null,
 request_key uuid not null,
 created_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now(),
 unique(created_by,request_key)
);
create index order_offers_customer_idx on public.order_offers(customer_id,created_at desc);
create table public.confirmed_orders (
 id uuid primary key default gen_random_uuid(),
 offer_id uuid not null unique references public.order_offers(id) on delete restrict,
 customer_id uuid not null references public.customers(id) on delete restrict,
 order_request_id uuid not null unique references public.order_requests(id) on delete restrict,
 request_key uuid not null,
 accepted_by uuid not null default auth.uid() references public.profiles(id) on delete restrict,
 accepted_at timestamptz not null default now(),
 unique(accepted_by,request_key)
);
create index confirmed_orders_customer_idx on public.confirmed_orders(customer_id,accepted_at desc);
alter table public.order_offers enable row level security;
alter table public.confirmed_orders enable row level security;
revoke all on public.order_offers,public.confirmed_orders from public,anon,authenticated;
grant select on public.order_offers,public.confirmed_orders to authenticated;
grant insert(order_request_id,proposed_prices,fulfillment_fee_xof,terms,expires_at,request_key) on public.order_offers to authenticated;
grant insert(offer_id,request_key) on public.confirmed_orders to authenticated;
create policy offers_read_ops on public.order_offers for select to authenticated
 using(exists(select 1 from public.staff_access where role='operations'));
create policy offers_read_member on public.order_offers for select to authenticated
 using(exists(select 1 from public.customers c where c.id=order_offers.customer_id) and not coalesce((select auth.jwt()->>'is_anonymous')='true',false));
create policy offers_insert_ops on public.order_offers for insert to authenticated
 with check(created_by=(select auth.uid()) and exists(select 1 from public.staff_access where role='operations'));
create policy confirmed_read_ops on public.confirmed_orders for select to authenticated
 using(exists(select 1 from public.staff_access where role='operations'));
create policy confirmed_read_member on public.confirmed_orders for select to authenticated
 using(exists(select 1 from public.customers c where c.id=confirmed_orders.customer_id) and not coalesce((select auth.jwt()->>'is_anonymous')='true',false));
create policy confirmed_insert_member on public.confirmed_orders for insert to authenticated
 with check(accepted_by=(select auth.uid()) and exists(select 1 from public.customers c where c.id=confirmed_orders.customer_id) and not coalesce((select auth.jwt()->>'is_anonymous')='true',false));

create function private.prepare_order_offer() returns trigger
language plpgsql security invoker set search_path='' as $body$
declare req record; original jsonb; item jsonb; price bigint; total bigint:=0;
 normalized jsonb:='[]'::jsonb; snapshots jsonb:='[]'::jsonb; seen uuid[]:=array[]::uuid[]; pack uuid;
begin
 if not exists(select 1 from public.staff_access where role='operations') then raise exception using errcode='42501',message='access denied';end if;
 select customer_id,snapshot_items into req from public.order_requests where id=new.order_request_id;
 if not found then raise exception using errcode='22023',message='request unavailable';end if;
 if new.expires_at is null or new.expires_at<=statement_timestamp() or new.expires_at>statement_timestamp()+interval '30 days' then raise exception using errcode='22023',message='invalid expiry';end if;
 if jsonb_typeof(new.proposed_prices) is distinct from 'array' then raise exception using errcode='22023',message='invalid prices';end if;
 if jsonb_array_length(new.proposed_prices)<>jsonb_array_length(req.snapshot_items) then raise exception using errcode='22023',message='all requested lines required';end if;
 for item in select value from jsonb_array_elements(new.proposed_prices) order by value->>'packaging_id' loop
   if jsonb_typeof(item) is distinct from 'object' then raise exception using errcode='22023',message='invalid item';end if;
   if not(item ?& array['packaging_id','amount_xof']) or (select count(*) from jsonb_object_keys(item))<>2
      or jsonb_typeof(item->'packaging_id') is distinct from 'string'
      or (item->>'packaging_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or jsonb_typeof(item->'amount_xof') is distinct from 'number'
      or (item->>'amount_xof') !~ '^[1-9][0-9]{0,9}$' then raise exception using errcode='22023',message='invalid price fields';end if;
   pack:=(item->>'packaging_id')::uuid;price:=(item->>'amount_xof')::bigint;
   if pack=any(seen) or price>1000000000 then raise exception using errcode='22023',message='duplicate or invalid price';end if;
   seen:=array_append(seen,pack);
   select value into original from jsonb_array_elements(req.snapshot_items) where value->>'packaging_id'=pack::text;
   if not found then raise exception using errcode='22023',message='unexpected packaging';end if;
   total:=total+price*(original->>'quantity')::integer;
   normalized:=normalized||jsonb_build_array(jsonb_build_object('packaging_id',pack,'amount_xof',price));
   snapshots:=snapshots||jsonb_build_array((original-'price_id'-'price_valid_from')||jsonb_build_object('amount_xof',price,'line_subtotal_xof',price*(original->>'quantity')::integer));
 end loop;
 new.customer_id:=req.customer_id;new.proposed_prices:=normalized;new.snapshot_items:=snapshots;new.subtotal_xof:=total;new.terms:=btrim(new.terms);
 return new;
end $body$;
revoke all on function private.prepare_order_offer() from public,anon,authenticated;
create trigger prepare_order_offer before insert on public.order_offers for each row execute function private.prepare_order_offer();

create function private.accept_order_offer() returns trigger
language plpgsql security invoker set search_path='' as $body$
declare offer record;
begin
 select customer_id,order_request_id,expires_at into offer from public.order_offers where id=new.offer_id;
 if not found or not exists(select 1 from public.customers c where c.id=offer.customer_id) or coalesce(auth.jwt()->>'is_anonymous'='true',false) then
   raise exception using errcode='42501',message='offer access denied';
 end if;
 if offer.expires_at<=statement_timestamp() then raise exception using errcode='22023',message='offer expired';end if;
 new.customer_id:=offer.customer_id;new.order_request_id:=offer.order_request_id;return new;
end $body$;
revoke all on function private.accept_order_offer() from public,anon,authenticated;
create trigger accept_order_offer before insert on public.confirmed_orders for each row execute function private.accept_order_offer();
commit;
