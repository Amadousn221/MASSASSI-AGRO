-- Candidate: non-binding requests only. Generate migration via local CLI.
begin;
create table public.order_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  created_by uuid not null references public.profiles(id) on delete restrict,
  request_key uuid not null,
  request_items jsonb not null,
  snapshot_items jsonb not null,
  estimated_subtotal_xof bigint check (estimated_subtotal_xof is null or estimated_subtotal_xof > 0),
  currency text not null default 'XOF' check (currency = 'XOF'),
  status text not null default 'demande' check (status = 'demande'),
  created_at timestamptz not null default now(),
  unique(customer_id, created_by, request_key)
);
create index order_requests_customer_created_idx on public.order_requests(customer_id, created_at desc);
alter table public.order_requests enable row level security;
revoke all on public.order_requests from public, anon, authenticated;
grant select on public.order_requests to authenticated;
grant insert (customer_id,request_key,request_items) on public.order_requests to authenticated;
create policy requests_read_member on public.order_requests for select to authenticated
  using (exists(select 1 from public.customers c where c.id=order_requests.customer_id)
    and not coalesce((select auth.jwt()->>'is_anonymous')='true',false));
create policy requests_insert_member on public.order_requests for insert to authenticated
  with check (created_by=(select auth.uid())
    and exists(select 1 from public.customers c where c.id=order_requests.customer_id)
    and not coalesce((select auth.jwt()->>'is_anonymous')='true',false));

-- Invoker trigger: reads only catalogue and customer rows visible under existing RLS.
-- No privileged function, no client-supplied snapshot or total.
create function private.prepare_order_request() returns trigger
language plpgsql security invoker set search_path = '' as $body$
declare
  item jsonb;
  pack record;
  pack_id uuid;
  qty integer;
  expected bigint;
  seen uuid[] := array[]::uuid[];
  snapshots jsonb := '[]'::jsonb;
  canonical jsonb := '[]'::jsonb;
  subtotal bigint := 0;
  all_priced boolean := true;
begin
  new.created_by := auth.uid();
  if new.created_by is null or not exists(select 1 from public.customers c where c.id=new.customer_id)
     or coalesce(auth.jwt()->>'is_anonymous'='true',false) then
    raise exception using errcode='42501',message='request access denied';
  end if;
  if jsonb_typeof(new.request_items) is distinct from 'array' then
    raise exception using errcode='22023',message='invalid items';
  end if;
  if jsonb_array_length(new.request_items) not between 1 and 50 then
    raise exception using errcode='22023',message='invalid items count';
  end if;
  for item in select value from jsonb_array_elements(new.request_items) order by value->>'packaging_id'
  loop
    if jsonb_typeof(item) is distinct from 'object' then
      raise exception using errcode='22023',message='invalid item';
    end if;
    if not (item ?& array['packaging_id','quantity','expected_amount_xof'])
       or (select count(*) from jsonb_object_keys(item)) <> 3
       or jsonb_typeof(item->'packaging_id') is distinct from 'string'
       or jsonb_typeof(item->'quantity') is distinct from 'number'
       or (item->>'quantity') !~ '^[1-9][0-9]{0,2}$'
       or (item->>'packaging_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or jsonb_typeof(item->'expected_amount_xof') not in ('number','null')
       then raise exception using errcode='22023',message='invalid item fields'; end if;
    if item->'expected_amount_xof' <> 'null'::jsonb and
      (item->>'expected_amount_xof') !~ '^[1-9][0-9]{0,9}$' then
      raise exception using errcode='22023',message='invalid expected price';
    end if;
    pack_id := (item->>'packaging_id')::uuid;
    qty := (item->>'quantity')::integer;
    expected := (item->>'expected_amount_xof')::bigint;
    if pack_id = any(seen) then raise exception using errcode='22023',message='duplicate packaging'; end if;
    seen := array_append(seen,pack_id);
    select p.id as packaging_id,p.label,p.unit_code,p.quantity as pack_quantity,p.availability,
      pr.id as product_id,pr.sku,pr.name,cp.id as price_id,cp.amount_xof,cp.valid_from
      into pack
      from public.catalog_packagings p join public.catalog_products pr on pr.id=p.product_id
      left join public.catalog_prices cp on cp.packaging_id=p.id
      where p.id=pack_id;
    if not found or pack.availability='indisponible' then
      raise exception using errcode='22023',message='packaging unavailable';
    end if;
    if expected is distinct from pack.amount_xof then
      raise exception using errcode='22023',message='catalogue price changed';
    end if;
    if pack.amount_xof is null then all_priced := false;
    else subtotal := subtotal + pack.amount_xof * qty; end if;
    canonical := canonical || jsonb_build_array(jsonb_build_object(
      'packaging_id',pack_id,'quantity',qty,'expected_amount_xof',expected));
    snapshots := snapshots || jsonb_build_array(jsonb_build_object(
      'packaging_id',pack_id,'product_id',pack.product_id,'sku',pack.sku,'name',pack.name,
      'packaging_label',pack.label,'unit',pack.unit_code,'pack_quantity',pack.pack_quantity,
      'quantity',qty,'price_id',pack.price_id,'price_valid_from',pack.valid_from,
      'amount_xof',pack.amount_xof,'line_subtotal_xof',pack.amount_xof * qty));
  end loop;
  new.request_items := canonical;
  new.snapshot_items := snapshots;
  new.estimated_subtotal_xof := case when all_priced then subtotal else null end;
  new.status := 'demande';
  new.currency := 'XOF';
  return new;
end $body$;
revoke all on function private.prepare_order_request() from public, anon, authenticated;
create trigger prepare_order_request before insert on public.order_requests
  for each row execute function private.prepare_order_request();
commit;
