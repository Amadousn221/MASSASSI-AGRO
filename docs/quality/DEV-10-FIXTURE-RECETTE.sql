-- Execute ONLY in isolated local synthetic Studio after checking URL.
-- Refuses existing fixture profiles and catalogue. No real data or secrets.
begin;
do $fixture$
declare
 ua uuid; ub uuid; uops uuid; ufin uuid; ca uuid; cb uuid; cat uuid; prod uuid; pack uuid;
begin
 select id into strict ua from auth.users where email='massassi-recette-client-a@example.invalid';
 select id into strict ub from auth.users where email='massassi-recette-client-b@example.invalid';
 select id into strict uops from auth.users where email='massassi-recette-ops@example.invalid';
 select id into strict ufin from auth.users where email='massassi-recette-finance@example.invalid';
 if exists(select 1 from public.profiles where id in (ua,ub,uops,ufin))
 or exists(select 1 from private.staff_roles where user_id in (ua,ub,uops,ufin))
 or exists(select 1 from public.catalog_categories where slug='recette-synthetique')
 or exists(select 1 from public.catalog_products where sku='RECETTE-001' or slug='recette-produit') then
   raise exception 'Fixture deja presente : aucune modification';
 end if;
 insert into public.profiles(id,display_name,active) values
 (ua,'Recette client A',true),(ub,'Recette client B',true),(uops,'Recette operations',true),(ufin,'Recette finance',true);
 insert into public.customers(business_name,segment,active) values('RECETTE Grossiste A','grossiste',true) returning id into ca;
 insert into public.customers(business_name,segment,active) values('RECETTE Detaillant B','revendeur_detaillant',true) returning id into cb;
 insert into public.customer_memberships(customer_id,user_id,active) values(ca,ua,true),(cb,ub,true);
 insert into private.staff_roles(user_id,role,active) values(uops,'operations',true),(ufin,'finance',true);
 insert into public.catalog_categories(slug,name,published) values('recette-synthetique','RECETTE - donnees fictives',true) returning id into cat;
 insert into public.catalog_products(category_id,sku,slug,name,published) values(cat,'RECETTE-001','recette-produit','RECETTE - produit fictif',true) returning id into prod;
 insert into public.catalog_packagings(product_id,code,label,unit_code,quantity,availability,published)
 values(prod,'recette-kg','RECETTE 1 kg','kg',1,'a_confirmer',true) returning id into pack;
 insert into public.catalog_prices(packaging_id,amount_xof,valid_from,published) values(pack,1500,now(),true);
end $fixture$;
commit;
