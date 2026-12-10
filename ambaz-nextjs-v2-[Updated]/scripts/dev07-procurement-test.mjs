import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createServerClient } from '@supabase/ssr';

assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.MASSASSI_DISPOSABLE_LOCAL,'1');
const cfg=JSON.parse(readFileSync(process.argv[2],'utf8'));
assert.equal(new URL(cfg.API_URL).origin,'http://127.0.0.1:54321');
assert.ok(['127.0.0.1','localhost'].includes(new URL(cfg.DB_URL).hostname));
const sql=input=>execFileSync('psql',['-X','-q','-v','ON_ERROR_STOP=1',cfg.DB_URL],{input,stdio:['pipe','pipe','pipe']}).toString();
const password='Local-test-'+randomBytes(20).toString('hex');
function totp(secret){
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,value=0;const bytes=[];
 for(const c of secret.toUpperCase().replace(/=+$/,'')){const idx=alphabet.indexOf(c);assert.ok(idx>=0);value=(value<<5)|idx;bits+=5;if(bits>=8){bits-=8;bytes.push((value>>bits)&255);}}
 const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
 const digest=createHmac('sha1',Buffer.from(bytes)).update(counter).digest();const offset=digest[digest.length-1]&15;
 return String((digest.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,'0');
}
async function fixture(label,role){
 const email='dev07-'+label+'@example.invalid';
 const r=await fetch(cfg.API_URL+'/auth/v1/admin/users',{method:'POST',headers:{apikey:cfg.SERVICE_ROLE_KEY,Authorization:'Bearer '+cfg.SERVICE_ROLE_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password,email_confirm:true})});
 assert.ok(r.ok);const data=await r.json();const id=data.id??data.user?.id;assert.match(id,/^[0-9a-f-]{36}$/);
 sql(`insert into public.profiles(id,display_name,active) values ('${id}','DEV07 synthetic',true);`);
 if(role)sql(`insert into private.staff_roles(user_id,role,active) values ('${id}','${role}',true);`);
 const jar=new Map();const client=createServerClient(cfg.API_URL,cfg.PUBLISHABLE_KEY,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:values=>{for(const {name,value,options} of values){if(!value||options.maxAge===0)jar.delete(name);else jar.set(name,value);}}}});
 const signed=await client.auth.signInWithPassword({email,password});assert.ok(!signed.error);
 return {id,client,jar};
}
async function elevate(user){
 const factor=await user.client.auth.mfa.enroll({factorType:'totp',friendlyName:'CI only'});assert.ok(!factor.error&&factor.data?.totp?.secret);
 const done=await user.client.auth.mfa.challengeAndVerify({factorId:factor.data.id,code:totp(factor.data.totp.secret)});assert.ok(!done.error);
}
const ops=await fixture('ops','operations'),finance=await fixture('finance','finance'),admin=await fixture('admin','admin'),customer=await fixture('customer',null);
const origin='http://127.0.0.1:4325',endpoint='/api/staff/procurement';
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','4325'],{env:{...process.env,SUPABASE_LOCAL_URL:'http://127.0.0.1:54321',SUPABASE_LOCAL_PUBLISHABLE_KEY:cfg.PUBLISHABLE_KEY,MASSASSI_LOCAL_APP_ORIGIN:origin,MASSASSI_PROCUREMENT_ENABLED:'1',MASSASSI_CONFIRMATIONS_ENABLED:'1'},stdio:'inherit'});
try{
 let ready=false;for(let i=0;i<80;i++){if(app.exitCode!==null)throw Error('app exited');try{if((await fetch(origin+endpoint+'?resource=suppliers')).status===401){ready=true;break}}catch{}await delay(500)}assert.ok(ready);
 async function call(user,body,expected,resource='suppliers',site=origin){
  const r=await fetch(origin+endpoint+'?resource='+resource,{method:body?'POST':'GET',headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):'',Origin:site,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  if(expected!==null)assert.equal(r.status,expected,resource);assert.match(r.headers.get('cache-control')??'',/no-store/);return {status:r.status,body:await r.json()};
 }
 if(process.env.MASSASSI_FINAL_AUDIT==='1'){
  sql(`do $audit$
  declare x record;
  begin
   for x in select p.oid,p.proname,p.prosecdef,p.proconfig from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.proname like 'project_%'
   loop
    if not x.prosecdef or not exists(select 1 from unnest(coalesce(x.proconfig,array[]::text[])) v where v in ('search_path=','search_path=""')) then raise exception 'projection function not hardened: %',x.proname;end if;
    if has_function_privilege('anon',x.oid,'EXECUTE') or has_function_privilege('authenticated',x.oid,'EXECUTE') then raise exception 'projection function exposed: %',x.proname;end if;
   end loop;
   if (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='private' and p.proname like 'project_%')<8 then raise exception 'projection inventory incomplete';end if;
   for x in select c.oid,c.relname,c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and (c.relname like 'finance_%' or c.relname='customer_delivery_tracking' or c.relname='customer_payment_balances')
   loop
    if not x.relrowsecurity then raise exception 'RLS disabled: %',x.relname;end if;
    if has_table_privilege('anon',x.oid,'SELECT') or has_table_privilege('authenticated',x.oid,'UPDATE') or has_table_privilege('authenticated',x.oid,'DELETE') then raise exception 'excess privileges: %',x.relname;end if;
   end loop;
   for x in select c.relname,c.reloptions from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='v' and c.relname like 'finance_%'
   loop
    if not ('security_invoker=true'=any(coalesce(x.reloptions,array[]::text[]))) then raise exception 'non invoker finance view: %',x.relname;end if;
   end loop;
  end $audit$;`);
  console.log('DEV10 PROJECTION SECURITY PASS — private definer ACL/search_path, projection RLS and invoker views');
 }
 await call(null,null,401);await call(ops,null,403);await call(finance,null,403);
 if(process.env.MASSASSI_FINANCE_ENABLED==='1'){const aal1=await finance.client.from('finance_order_balances').select('*');assert.ok(!aal1.error);assert.deepEqual(aal1.data,[]);}
 if(process.env.MASSASSI_COST_ENABLED==='1'){const denied=await finance.client.from('finance_line_economics').select('*');assert.ok(!denied.error);assert.deepEqual(denied.data,[]);}
 await elevate(ops);await elevate(finance);await elevate(admin);await elevate(customer);
 for(const user of [finance,admin,customer]){await call(user,null,403);await call(user,null,403,'intentions');}
 const supplier={resource:'supplier',code:'CI_SUPPLIER',business_name:'Fournisseur fictif DEV07'};
 await call(ops,supplier,403,'suppliers','http://evil.invalid');
 const created=(await call(ops,supplier,201)).body.supplier;assert.equal(created.code,supplier.code);
 await call(ops,supplier,409);
 const pkg='53000000-0000-4000-8000-000000000001';
 const draft={resource:'intention',supplier_id:created.id,packaging_id:pkg,quantity:10,proposed_unit_cost_xof:700,request_key:randomUUID()};
 await call(ops,{...draft,quantity:0},400);
 await call(ops,{...draft,estimated_cost_xof:1},400);
 const pair=await Promise.all([call(ops,draft,null),call(ops,draft,null)]);
 assert.deepEqual(pair.map(x=>x.status).sort(),[200,201]);
 const intention=pair[0].body.intention;assert.equal(pair[1].body.intention.id,intention.id);assert.equal(intention.estimated_cost_xof,7000);assert.equal(intention.status,'brouillon');
 await call(ops,{...draft,quantity:11},409);
 const noCost=(await call(ops,{...draft,request_key:randomUUID(),proposed_unit_cost_xof:null},201)).body.intention;
 assert.equal(noCost.estimated_cost_xof,null);
 assert.equal((await call(ops,null,200,'intentions')).body.intentions.length,2);
 for(const user of [finance,admin,customer]){
   const direct=await user.client.from('purchase_intentions').select('*');assert.ok(!direct.error);assert.deepEqual(direct.data,[]);
   const suppliers=await user.client.from('suppliers').select('*');assert.ok(!suppliers.error);assert.deepEqual(suppliers.data,[]);
   const write=await user.client.from('suppliers').insert({code:'FORBIDDEN',business_name:'Forbidden'});assert.ok(write.error);
 }
 const forbidden=await ops.client.from('purchase_intentions').update({status:'commandee'}).eq('id',intention.id);assert.ok(forbidden.error);
 const forged=await ops.client.from('purchase_intentions').insert({supplier_id:created.id,packaging_id:pkg,quantity:1,proposed_unit_cost_xof:1,request_key:randomUUID(),created_by:customer.id});assert.ok(forged.error);
 const buy={resource:'purchase',intention_id:intention.id,unit_cost_xof:720,external_reference:'CI-EXTERNAL-001',request_key:randomUUID()};
 const purchase=(await call(ops,buy,201)).body.purchase;
 assert.equal(purchase.quantity,10);assert.equal(purchase.total_cost_xof,7200);
 assert.equal(purchase.packaging_label,'Kilogramme test');
 assert.equal((await call(ops,buy,200)).body.purchase.id,purchase.id);
 await call(ops,{...buy,request_key:randomUUID()},409);
 await call(finance,buy,403);
 const receipt={resource:'receipt',purchase_id:purchase.id,accepted_quantity:4,rejected_quantity:1,rejection_reason:'Fixture écart',request_key:randomUUID()};
 const first=(await call(ops,receipt,201)).body.receipt;
 assert.equal(first.receipt_seq,1);assert.equal(first.cumulative_accounted,5);
 assert.equal((await call(ops,receipt,200)).body.receipt.id,first.id);
 await call(ops,{...receipt,rejection_reason:null,request_key:randomUUID()},400);
 await call(ops,{...receipt,accepted_quantity:6,request_key:randomUUID()},409);
 const contenders=[{...receipt,accepted_quantity:4,rejected_quantity:0,rejection_reason:null,request_key:randomUUID()},{...receipt,accepted_quantity:4,rejected_quantity:0,rejection_reason:null,request_key:randomUUID()}];
 const races=await Promise.all(contenders.map(body=>call(ops,body,null)));
 assert.deepEqual(races.map(r=>r.status).sort(),[201,409]);
 const final={...receipt,accepted_quantity:1,rejected_quantity:0,rejection_reason:null,request_key:randomUUID()};
 const sameReceipt=await Promise.all([call(ops,final,null),call(ops,final,null)]);
 assert.deepEqual(sameReceipt.map(r=>r.status).sort(),[200,201]);
 assert.equal(sameReceipt[0].body.receipt.id,sameReceipt[1].body.receipt.id);
 await call(ops,{...final,request_key:randomUUID()},409);
 const summary=await ops.client.from('purchase_receipt_summary').select('*').eq('purchase_id',purchase.id).single();
 assert.ok(!summary.error);assert.equal(summary.data.purchased_quantity,10);assert.equal(summary.data.accepted_quantity,9);assert.equal(summary.data.rejected_quantity,1);assert.equal(summary.data.remaining_quantity,0);
 const apiSummary=await call(ops,null,200,'receipt-summary&purchase='+purchase.id);
 assert.equal(apiSummary.body.summary.remaining_quantity,0);
 const lots=(await call(ops,null,200,'received-lots&packaging='+pkg)).body;
 assert.equal(lots.source,'accepted_receipts');
 assert.equal(lots.pagination.total,3);
 assert.equal(new Set(lots.received_lots.map(l=>l.id)).size,3);
 assert.equal(lots.received_lots.reduce((sum,l)=>sum+l.accepted_quantity,0),9);
 for(const lot of lots.received_lots){
   assert.equal(lot.purchase_id,purchase.id);
   assert.equal(lot.recorded_purchases.packaging_id,pkg);
   assert.equal(lot.recorded_purchases.pack_quantity,1);
   assert.equal(lot.recorded_purchases.unit_code,'kg');
   assert.equal(lot.recorded_purchases.unit_cost_xof,undefined);
   assert.equal(lot.available_quantity,undefined);
 }
 const page2=(await call(ops,null,200,'received-lots&packaging='+pkg+'&limit=2&page=2')).body;
 assert.equal(page2.pagination.total,3);assert.equal(page2.received_lots.length,1);
 await call(ops,null,400,'received-lots&limit=101');
 await call(ops,null,400,'received-lots&packaging=invalid');
 await call(finance,null,403,'received-lots');
 await call(admin,null,403,'received-lots');
 await call(customer,null,403,'received-lots');
 // A fully rejected receipt produces no stock origin.
 const rejectBuy=(await call(ops,{...buy,intention_id:noCost.id,external_reference:'CI-EXTERNAL-REJECTED',request_key:randomUUID()},201)).body.purchase;
 const rejectReceipt=(await call(ops,{resource:'receipt',purchase_id:rejectBuy.id,accepted_quantity:0,rejected_quantity:10,rejection_reason:'Fixture rejet total',request_key:randomUUID()},201)).body.receipt;
 const afterReject=(await call(ops,null,200,'received-lots&packaging='+pkg)).body;
 assert.equal(afterReject.pagination.total,3);
 assert.equal(afterReject.received_lots.reduce((sum,l)=>sum+l.accepted_quantity,0),9);
 console.log('PASS DEV07 received lots — accepted receipts only, exact packaging snapshot, pagination, confidential access');
 const stock=async()=> (await call(ops,null,200,'stock-lots&packaging='+pkg)).body.stock_lots;
 const before=await stock();
 assert.equal(before.length,3);assert.equal(before.reduce((sum,x)=>sum+x.physical_quantity,0),9);
 const loss={resource:'stock-loss',receipt_id:first.id,quantity:1,reason:'Fixture produit détérioré',request_key:randomUUID()};
 await call(ops,{...loss,receipt_id:rejectReceipt.id,request_key:randomUUID()},409);
 await call(ops,{...loss,reason:' '},400);
 const lossPair=await Promise.all([call(ops,loss,null),call(ops,loss,null)]);
 assert.deepEqual(lossPair.map(r=>r.status).sort(),[200,201]);
 assert.equal(lossPair[0].body.loss.id,lossPair[1].body.loss.id);
 await call(ops,{...loss,quantity:2},409);
 const competition=await Promise.all([call(ops,{...loss,quantity:2,request_key:randomUUID()},null),call(ops,{...loss,quantity:2,request_key:randomUUID()},null)]);
 assert.deepEqual(competition.map(r=>r.status).sort(),[201,409]);
 const balances=await stock();
 assert.equal(balances.find(x=>x.receipt_id===first.id).physical_quantity,1);
 assert.equal(balances.reduce((sum,x)=>sum+x.physical_quantity,0),6);
 assert.ok(balances.every(x=>x.available_quantity===x.physical_quantity&&x.reserved_quantity===0&&x.unit_cost_xof===undefined));
 await call(ops,{...loss,quantity:2,request_key:randomUUID()},409);
 const alter=await ops.client.from('stock_events').update({quantity:0}).eq('id',lossPair[0].body.loss.id);assert.ok(alter.error);
 const oldWrite=await ops.client.from('stock_losses').insert({receipt_id:first.id,quantity:1,reason:'Forbidden old path',request_key:randomUUID()});assert.ok(oldWrite.error);
 for(const user of [finance,admin,customer]){
   await call(user,null,403,'stock-lots');await call(user,loss,403);
   const rows=await user.client.from('stock_lot_balances').select('*');assert.ok(!rows.error);assert.deepEqual(rows.data,[]);
 }
 console.log('DEV07 STOCK LOSS PASS — physical receipts less losses, duplicate and concurrent loss denied, roles isolated');
 for(const user of [finance,admin,customer]){
   for(const table of ['recorded_purchases','purchase_receipts','purchase_receipt_summary']){
     const hidden=await user.client.from(table).select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);
   }
 }
 const mutation=await ops.client.from('purchase_receipts').update({accepted_quantity:99}).eq('id',first.id);assert.ok(mutation.error);
 const forgedSeq=await ops.client.from('purchase_receipts').insert({purchase_id:purchase.id,accepted_quantity:1,rejected_quantity:0,request_key:randomUUID(),receipt_seq:999});assert.ok(forgedSeq.error);
 console.log('DEV07 RECEIPTS PASS — recorded purchase, immutable snapshot, partial receipts, rejected quantities, concurrent over-receipt denied, isolation');
 // Separate customer request and immutable commercial offer.
 const company=randomUUID();
 sql(`insert into public.customers(id,business_name,segment,active) values ('${company}','DEV07 confirmation fixture','grossiste',true);
 insert into public.customer_memberships(customer_id,user_id,active) values ('${company}','${customer.id}',true);`);
 const current=await customer.client.from('catalog_prices').select('amount_xof').eq('packaging_id',pkg).single();
 assert.ok(!current.error);
 const requestResult=await customer.client.from('order_requests').insert({customer_id:company,request_key:randomUUID(),request_items:[{packaging_id:pkg,quantity:2,expected_amount_xof:current.data.amount_xof}]}).select('id').single();
 assert.ok(!requestResult.error);
 const rid=requestResult.data.id;
 async function confirm(user,body,expected){
   const r=await fetch(origin+'/api/order-confirmations?request='+rid,{method:body?'POST':'GET',headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):'',Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
   if(expected!==null)assert.equal(r.status,expected);assert.match(r.headers.get('cache-control')??'',/no-store/);return {status:r.status,body:await r.json()};
 }
 const proposal={resource:'offer',order_request_id:rid,proposed_prices:[{packaging_id:pkg,amount_xof:1500}],fulfillment_fee_xof:200,terms:'Fixture conditions à accepter, sans promesse de stock',expires_at:new Date(Date.now()+3600000).toISOString(),request_key:randomUUID()};
 await confirm(null,null,401);await confirm(finance,null,404);await confirm(customer,proposal,403);
 await confirm(ops,{...proposal,proposed_prices:[{packaging_id:randomUUID(),amount_xof:1500}]},409);
 await confirm(ops,{...proposal,expires_at:new Date(Date.now()-1000).toISOString()},409);
 const offer=(await confirm(ops,proposal,201)).body.offer;
 assert.equal(offer.subtotal_xof,3000);assert.equal(offer.total_xof,3200);
 assert.equal(offer.snapshot_items[0].quantity,2);assert.equal(offer.snapshot_items[0].amount_xof,1500);
 assert.equal((await confirm(ops,proposal,200)).body.offer.id,offer.id);
 assert.equal((await confirm(customer,null,200)).body.order,null);
 const accept={resource:'accept',offer_id:offer.id,request_key:randomUUID()};
 await call(ops,{resource:'stock-event',receipt_id:first.id,order_id:rid,action:'reserve',quantity:1,reason:'Not confirmed',request_key:randomUUID()},409);
 await confirm(ops,accept,403);await confirm(finance,accept,403);
 const concurrent=await Promise.all([confirm(customer,accept,null),confirm(customer,accept,null)]);
 assert.deepEqual(concurrent.map(x=>x.status).sort(),[200,201]);
 const order=concurrent[0].body.order;
 assert.equal(concurrent[1].body.order.id,order.id);
 assert.equal((await confirm(customer,null,200)).body.order.id,order.id);
 await confirm(customer,{...accept,request_key:randomUUID()},409);
 // Lot and confirmed-line ceilings, across distinct lots.
 const lot4=balances.find(x=>x.receipt_id!==first.id&&x.physical_quantity===4);
 assert.ok(lot4);
 const evt={resource:'stock-event',receipt_id:lot4.receipt_id,order_id:order.id,action:'reserve',quantity:2,reason:'Fixture préparation',request_key:randomUUID()};
 const other={...evt,receipt_id:first.id,quantity:1,request_key:randomUUID()};
 await call(customer,evt,403);await call(finance,evt,403);
 const allocationRace=await Promise.all([call(ops,evt,null),call(ops,other,null)]);
 assert.deepEqual(allocationRace.map(r=>r.status).sort(),[201,409]);
 const winner=allocationRace[0].status===201?evt:other;
 const win=(await call(ops,winner,200)).body.event;
 assert.equal(win.quantity,winner.quantity);
 const cancel={...winner,action:'release',quantity:winner.quantity,request_key:randomUUID()};
 await call(ops,cancel,201);
 const pairReserve=await Promise.all([call(ops,{...evt,request_key:randomUUID()},null),call(ops,{...evt,request_key:randomUUID()},null)]);
 assert.deepEqual(pairReserve.map(r=>r.status).sort(),[201,409]);
 const reserved=await stock();
 assert.equal(reserved.find(x=>x.receipt_id===lot4.receipt_id).reserved_quantity,2);
 assert.equal(reserved.find(x=>x.receipt_id===lot4.receipt_id).available_quantity,2);
 await call(ops,{...loss,receipt_id:lot4.receipt_id,quantity:3,request_key:randomUUID()},409);
 await call(ops,{...evt,action:'release',quantity:3,request_key:randomUUID()},409);
 const dispatch={...evt,action:'dispatch',quantity:1,request_key:randomUUID()};
 const dispatchPair=await Promise.all([call(ops,dispatch,null),call(ops,dispatch,null)]);
 assert.deepEqual(dispatchPair.map(r=>r.status).sort(),[200,201]);
 const shipped=(await stock()).find(x=>x.receipt_id===lot4.receipt_id);
 assert.equal(shipped.physical_quantity,3);assert.equal(shipped.reserved_quantity,1);assert.equal(shipped.available_quantity,2);assert.equal(shipped.dispatched_quantity,1);
 await call(ops,{...evt,quantity:1,request_key:randomUUID()},409);
 await call(ops,{...evt,action:'release',quantity:1,request_key:randomUUID()},201);
 await call(ops,{...evt,quantity:1,request_key:randomUUID()},201);
 await call(ops,{...evt,action:'dispatch',quantity:1,request_key:randomUUID()},201);
 if(process.env.MASSASSI_COST_ENABLED==='1'){
   const economy=await finance.client.from('finance_line_economics').select('*').eq('order_id',order.id).single();
   assert.ok(!economy.error,JSON.stringify(economy.error));assert.equal(economy.data.dispatched_quantity,2);assert.equal(economy.data.dispatched_cost_xof,1440);assert.equal(economy.data.delivered_quantity,0);assert.equal(economy.data.margin_status,'no_delivery');
   for(const user of [ops,customer,admin])for(const table of ['finance_order_lines','finance_dispatch_costs','finance_delivered_quantities','finance_line_economics']){const hidden=await user.client.from(table).select('*');assert.ok(!hidden.error,JSON.stringify(hidden.error));assert.deepEqual(hidden.data,[]);}
   const forged=await finance.client.from('finance_dispatch_costs').update({unit_cost_xof:1}).eq('order_id',order.id);assert.ok(forged.error);
 }
 const done=(await stock()).find(x=>x.receipt_id===lot4.receipt_id);
 assert.equal(done.physical_quantity,2);assert.equal(done.reserved_quantity,0);assert.equal(done.dispatched_quantity,2);
 await call(ops,{...evt,quantity:1,request_key:randomUUID()},409);
 for(const user of [customer,finance,admin]){const hidden=await user.client.from('stock_events').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);}
 const forgedEvent=await ops.client.from('stock_events').insert({receipt_id:first.id,order_id:order.id,action:'reserve',quantity:1,reason:'Forged sequence',request_key:randomUUID(),lot_seq:100});assert.ok(forgedEvent.error);
 // Read-only operations UI, real cookies and roles, no privileged browser key.
 assert.ok(process.env.MASSASSI_BROWSER_ROOT);
 const {chromium}=createRequire(resolve(process.env.MASSASSI_BROWSER_ROOT,'package.json'))('playwright');
 const browser=await chromium.launch();
 try{
   const open=async(user,width)=>{
     const context=await browser.newContext({viewport:{width,height:844}});
     if(user)await context.addCookies([...user.jar].map(([name,value])=>({name,value,url:origin,httpOnly:true,sameSite:'Lax'})));
     const page=await context.newPage();
     await page.goto(origin+'/staff/operations');
     return {context,page};
   };
   for(const user of [null,customer,finance,admin]){
     const {context,page}=await open(user,390);
     await page.getByRole('alert').filter({hasText:user?'Accès refusé':'Connexion du personnel requise'}).waitFor();
     assert.equal(await page.getByRole('table',{name:'Données opérations'}).count(),0);
     await context.close();
   }
   for(const width of [390,1280]){
     const {context,page}=await open(ops,width);
     const table=page.getByRole('table',{name:'Données opérations'});
     await table.getByText('CI_SUPPLIER',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Achats enregistrés',exact:true}).click();
     await table.getByText('CI-EXTERNAL-001',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Voir les réceptions',exact:true}).first().click();
     await table.getByRole('columnheader',{name:'Accepté',exact:true}).waitFor();
     await page.getByRole('button',{name:'Stocks',exact:true}).click();
     await table.getByRole('columnheader',{name:'Disponible interne',exact:true}).waitFor();
     await table.getByText(lot4.receipt_id,{exact:true}).waitFor();
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
     await context.close();
   }
   const writeView=await open(ops,390);
   const wp=writeView.page;
   const wt=wp.getByRole('table',{name:'Données opérations'});
   await wt.getByText('CI_SUPPLIER',{exact:true}).waitFor();
   const denied=await fetch(origin+endpoint,{method:'POST',headers:{Cookie:[...ops.jar].map(([k,v])=>k+'='+v).join('; '),Origin:origin,'Content-Type':'application/json','X-Massassi-Actor':customer.id},body:JSON.stringify({resource:'supplier',code:'WRONG_ACTOR',business_name:'Forbidden'})});
   assert.equal(denied.status,403);
   assert.equal((await denied.json()).status,'actor_changed');
   await wp.getByRole('button',{name:'Créer un fournisseur',exact:true}).click();
   await wp.getByLabel('Code fournisseur',{exact:true}).fill('CI_UI_SUPPLIER');
   await wp.getByLabel('Nom du fournisseur',{exact:true}).fill('Fournisseur UI fictif');
   await wp.getByRole('button',{name:'Confirmer l’enregistrement',exact:true}).click();
   await wt.getByText('CI_UI_SUPPLIER',{exact:true}).waitFor();
   await wp.getByRole('button',{name:'Intentions d’achat',exact:true}).click();
   await wp.getByRole('button',{name:'Créer une intention d’achat',exact:true}).click();
   await wp.getByLabel('Fournisseur',{exact:true}).selectOption(created.id);
   await wp.getByLabel('Conditionnement',{exact:true}).selectOption(pkg);
   await wp.getByLabel('Quantité (conditionnements)',{exact:true}).fill('7');
   await wp.getByLabel('Coût unitaire estimé (FCFA, facultatif)',{exact:true}).fill('750');
   await wp.getByRole('button',{name:'Confirmer l’enregistrement',exact:true}).click();
   await wp.getByRole('status').filter({hasText:'Opération enregistrée.'}).waitFor();
   const newIntentions=(await call(ops,null,200,'intentions')).body.intentions;
   assert.equal(newIntentions.filter(x=>x.quantity===7&&x.proposed_unit_cost_xof===750).length,1);
   const freshIntent=newIntentions.find(x=>x.quantity===7&&x.proposed_unit_cost_xof===750);
   assert.ok(freshIntent?.id);
   await wt.getByRole('row').filter({hasText:noCost.id}).getByText('Déjà enregistré',{exact:true}).waitFor();
   assert.equal(await wt.getByRole('row').filter({hasText:noCost.id}).getByRole('button',{name:'Enregistrer un achat',exact:true}).count(),0);
   const intentionRow=wt.getByRole('row').filter({hasText:freshIntent.id});
   await intentionRow.getByRole('button',{name:'Enregistrer un achat',exact:true}).click();
   await wp.getByLabel('Coût unitaire (FCFA)',{exact:true}).fill('700');
   await wp.getByLabel('Référence externe',{exact:true}).fill('CI-UI-EXTERNAL');
   const purchaseResponse=wp.waitForResponse(r=>r.url().endsWith(endpoint)&&r.request().method()==='POST');
   await wp.getByRole('button',{name:'Confirmer l’enregistrement',exact:true}).click();
   const purchaseHttp=await purchaseResponse;
   assert.equal(purchaseHttp.status(),201,'UI purchase '+JSON.stringify(await purchaseHttp.json()));
   await wp.getByRole('status').filter({hasText:'Opération enregistrée.'}).waitFor();
   await wp.getByRole('button',{name:'Achats enregistrés',exact:true}).click();
   await wt.getByRole('row').filter({hasText:'CI-UI-EXTERNAL'}).getByRole('button',{name:'Voir les réceptions'}).click();
   await wp.getByRole('button',{name:'Enregistrer une réception',exact:true}).click();
   await wp.getByLabel('Quantité acceptée',{exact:true}).fill('2');
   let committedReceipt;
   await wp.route('**/api/staff/procurement',async route=>{
     if(route.request().method()!=='POST')return route.continue();
     const result=await route.fetch();
     assert.equal(result.status(),201);
     committedReceipt=(await result.json()).receipt;
     await route.abort('failed');
   });
   await wp.getByRole('button',{name:'Confirmer l’enregistrement',exact:true}).click();
   await wp.getByRole('alert').filter({hasText:'Enregistrement non confirmé'}).waitFor();
   assert.ok(committedReceipt?.id);
   await wp.unroute('**/api/staff/procurement');
   await wp.getByRole('button',{name:'Réessayer la même opération',exact:true}).click();
   await wp.getByRole('status').filter({hasText:'Opération enregistrée.'}).waitFor();
   await wt.getByRole('columnheader',{name:'Accepté',exact:true}).waitFor();
   assert.equal(await wt.locator('tbody tr').count(),1);
   await wp.getByRole('button',{name:'Stocks',exact:true}).click();
   const newLot=wt.getByRole('row').filter({hasText:committedReceipt.id});
   await newLot.getByRole('button',{name:'Déclarer une perte',exact:true}).click();
   await wp.getByLabel('Quantité perdue (conditionnements)',{exact:true}).fill('1');
   await wp.getByLabel('Motif de la perte',{exact:true}).fill('Fixture perte UI');
   await wp.getByRole('button',{name:'Confirmer l’enregistrement',exact:true}).click();
   await wp.getByRole('status').filter({hasText:'Opération enregistrée.'}).waitFor();
   const afterLoss=(await stock()).find(row=>row.receipt_id===committedReceipt.id);
   assert.equal(afterLoss.physical_quantity,1);
   const newRequest=await customer.client.from('order_requests').insert({customer_id:company,request_key:randomUUID(),request_items:[{packaging_id:pkg,quantity:1,expected_amount_xof:current.data.amount_xof}]}).select('id').single();
   assert.ok(!newRequest.error);
   // Offer and acceptance through genuine browser sessions.
   const offerView=await open(ops,1280);
   await offerView.page.getByRole('button',{name:'Demandes clients',exact:true}).click();
   await offerView.page.getByRole('row').filter({hasText:newRequest.data.id}).getByRole('link',{name:'Consulter la demande'}).click();
   await offerView.page.getByLabel('Prix unitaire FCFA',{exact:false}).fill('1500');
   await offerView.page.getByLabel('Frais (FCFA)',{exact:true}).fill('200');
   await offerView.page.getByLabel('Date limite (heure de Dakar)',{exact:true}).fill(new Date(Date.now()+3600000).toISOString().slice(0,16));
   await offerView.page.getByLabel('Conditions commerciales',{exact:true}).fill('Fixture offre UI, sans promesse de stock');
   await offerView.page.getByRole('button',{name:'Enregistrer l’offre',exact:true}).click();
   await offerView.page.getByText('Offre enregistrée.',{exact:true}).waitFor();
   await offerView.page.getByRole('heading',{name:'Conditions proposées',exact:true}).waitFor();
   await offerView.context.close();
   const clientView=await open(customer,390);
   await clientView.page.goto(origin+'/order-offer?request='+newRequest.data.id);
   await clientView.page.getByRole('heading',{name:'Conditions proposées',exact:true}).waitFor();
   const acceptButton=clientView.page.getByRole('button',{name:'Accepter et confirmer la commande',exact:true});
   assert.equal(await acceptButton.isEnabled(),false);
   await clientView.page.getByRole('checkbox').check();
   await acceptButton.click();
   await clientView.page.getByText('Commande confirmée.',{exact:true}).waitFor();
   await clientView.page.getByRole('status').filter({hasText:'Commande confirmée :'}).waitFor();
   await clientView.context.close();
   const confirmed=await customer.client.from('confirmed_orders').select('id').eq('order_request_id',newRequest.data.id).single();
   assert.ok(!confirmed.error);
   const newOrder=confirmed.data;
   assert.ok(newOrder.id);
   console.log('DEV07 COMMERCIAL UI PASS — operator offer, explicit customer agreement and confirmed order');
   await wp.getByRole('button',{name:'Actualiser',exact:true}).click();
   for(const movement of ['reserve','release','reserve','dispatch']){
     await newLot.getByRole('button',{name:'Gérer une réservation ou sortie',exact:true}).click();
     await wp.getByLabel('Commande confirmée',{exact:true}).selectOption(newOrder.id);
     await wp.getByLabel('Type de mouvement',{exact:true}).selectOption(movement);
     await wp.getByLabel('Quantité (conditionnements)',{exact:true}).fill('1');
     await wp.getByLabel('Motif du mouvement',{exact:true}).fill('Fixture mouvement '+movement);
     await wp.getByRole('button',{name:'Confirmer l’enregistrement',exact:true}).click();
     await wp.getByRole('status').filter({hasText:'Opération enregistrée.'}).waitFor();
   }
   const finalLot=(await stock()).find(row=>row.receipt_id===committedReceipt.id);
   assert.equal(finalLot.physical_quantity,0);
   assert.equal(finalLot.reserved_quantity,0);
   assert.equal(finalLot.dispatched_quantity,1);
   const history=(await call(ops,null,200,'stock-history&receipt='+committedReceipt.id)).body.stock_history;
   assert.equal(history.length,5);
   assert.deepEqual(history.map(x=>x.action).sort(),['dispatch','loss','release','reserve','reserve']);
   for(const user of [finance,admin,customer])await call(user,null,403,'stock-history&receipt='+committedReceipt.id);
   await newLot.getByRole('button',{name:'Historique du lot',exact:true}).click();
   await wp.getByRole('heading',{name:'Historique du lot',exact:true}).waitFor();
   await wt.getByText('Fixture mouvement dispatch',{exact:true}).waitFor();
   assert.equal(await wt.locator('tbody tr').count(),5);
   await wp.getByRole('button',{name:'Retour aux stocks',exact:true}).click();
   console.log('DEV07 INTENTION AND ALLOCATION UI PASS — existing supplier/packaging, confirmed order, reserve/release/dispatch');
   await writeView.context.close();
   console.log('DEV07 OPERATIONS WRITES PASS — actor mismatch, supplier, purchase, lost receipt response/retry, loss');
   const revokedView=await open(ops,390);
   await revokedView.page.getByText('CI_SUPPLIER',{exact:true}).waitFor();
   sql(`update private.staff_roles set active=false where user_id='${ops.id}' and role='operations';`);
   await revokedView.page.getByRole('button',{name:'Actualiser',exact:true}).click();
   await revokedView.page.getByRole('alert').filter({hasText:'Accès refusé'}).waitFor();
   assert.equal(await revokedView.page.getByText('CI_SUPPLIER',{exact:true}).count(),0);
   await revokedView.context.close();
   sql(`update private.staff_roles set active=true where user_id='${ops.id}' and role='operations';`);
   console.log('DEV07 OPERATIONS UI PASS — real role checks, suppliers, purchases, receipts, stocks, revocation, mobile and desktop');
 }finally{await browser.close()}
 console.log('DEV07 ALLOCATION PASS — confirmed order only, lot/line concurrency, reserve/release/dispatch, immutable ledger and roles');
 if(process.env.MASSASSI_LOGISTICS_ENABLED==='1'){
   const logistics='/api/staff/logistics';
   const readLogistics=async(user,resource,run='')=>{
     const response=await fetch(origin+logistics+'?resource='+resource+(run?'&run='+run:''),{headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):''}});
     assert.match(response.headers.get('cache-control')??'',/no-store/);return {status:response.status,body:await response.json()};
   };
   const writeLogistics=async(user,payload,site=origin,actor='')=>{
     const response=await fetch(origin+logistics,{method:'POST',headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):'',Origin:site,'Content-Type':'application/json',...(actor?{'X-Massassi-Actor':actor}:{})},body:JSON.stringify(payload)});
     assert.match(response.headers.get('cache-control')??'',/no-store/);return {status:response.status,body:await response.json()};
   };
   const zonePayload={resource:'zone',code:'CI_ZONE',label:'Zone fictive',request_key:randomUUID()};
   assert.equal((await readLogistics(null,'zone')).status,401);
   for(const user of [finance,admin,customer]){
     assert.equal((await readLogistics(user,'zone')).status,403);
     assert.equal((await writeLogistics(user,zonePayload)).status,403);
     const direct=await user.client.from('delivery_zones').select('*');assert.ok(!direct.error);assert.deepEqual(direct.data,[]);
   }
   assert.equal((await writeLogistics(ops,zonePayload,'http://evil.invalid')).status,403);
   assert.equal((await writeLogistics(ops,zonePayload,origin,customer.id)).status,403);
   const zonePair=await Promise.all([writeLogistics(ops,zonePayload),writeLogistics(ops,zonePayload)]);
   assert.deepEqual(zonePair.map(x=>x.status).sort(),[200,201]);
   const zone=zonePair[0].body.zone;assert.equal(zonePair[1].body.zone.id,zone.id);
   assert.equal((await writeLogistics(ops,{...zonePayload,label:'Different'})).status,409);
   const runPayload={resource:'run',zone_id:zone.id,label:'Tournée fictive',starts_at:new Date(Date.now()+3600000).toISOString(),ends_at:new Date(Date.now()+7200000).toISOString(),request_key:randomUUID()};
   assert.equal((await writeLogistics(ops,{...runPayload,ends_at:runPayload.starts_at})).status,400);
   const runResult=await writeLogistics(ops,runPayload);assert.equal(runResult.status,201);
   const run=runResult.body.run;assert.equal(run.status,'brouillon');
   assert.equal((await writeLogistics(ops,runPayload)).status,200);
   const otherResult=await writeLogistics(ops,{...runPayload,label:'Seconde tournée',request_key:randomUUID()});assert.equal(otherResult.status,201);
   const otherRun=otherResult.body.run;
   const beforeStock=await stock();
   const assignment={resource:'assignment',run_id:run.id,order_id:order.id,request_key:randomUUID()};
   assert.ok([403,409].includes((await writeLogistics(ops,{...assignment,order_id:rid})).status));
   const race=await Promise.all([writeLogistics(ops,assignment),writeLogistics(ops,{...assignment,run_id:otherRun.id,request_key:randomUUID()})]);
   assert.deepEqual(race.map(x=>x.status).sort(),[201,409]);
   const winnerAssignment=race.find(x=>x.status===201).body.assignment;
   const winnerRun=winnerAssignment.run_id;
   assert.equal((await readLogistics(ops,'assignment',winnerRun)).body.assignments[0].id,winnerAssignment.id);
   assert.equal((await readLogistics(ops,'run')).body.runs.length,2);
   const prepUrl=origin+logistics+'?resource=preparation&run='+winnerRun+'&order='+order.id;
   const prepRead=async(user,url=prepUrl)=>fetch(url,{headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):''}});
   const preparation=await prepRead(ops);assert.equal(preparation.status,200);
   const lines=(await preparation.json()).preparation;
   assert.equal(lines.length,1);
   assert.equal(lines[0].ordered_quantity,2);assert.equal(lines[0].dispatched_quantity,2);assert.equal(lines[0].reserved_quantity,0);
   assert.equal(lines[0].remaining_to_dispatch,0);assert.equal(lines[0].remaining_to_reserve,0);
   const wrongRun=winnerRun===run.id?otherRun.id:run.id;
   assert.equal((await prepRead(ops,origin+logistics+'?resource=preparation&run='+wrongRun+'&order='+order.id)).status,404);
   assert.equal((await prepRead(null)).status,401);
   for(const user of [customer,finance,admin]){
     assert.equal((await prepRead(user)).status,403);
     const direct=await user.client.from('delivery_preparation_lines').select('*');assert.ok(!direct.error);assert.deepEqual(direct.data,[]);
   }
   const ready=await readLogistics(ops,'readiness',winnerRun);
   assert.equal(ready.status,200);
   assert.equal(ready.body.indicative,true);
   assert.deepEqual(ready.body.readiness,[{id:order.id,order_id:order.id,line_count:1,covered_lines:1,dispatched_lines:1,preparation_status:'Sortie complète'}]);
   const emptyReadiness=await readLogistics(ops,'readiness',wrongRun);
   assert.equal(emptyReadiness.status,200);assert.deepEqual(emptyReadiness.body.readiness,[]);
   for(const user of [customer,finance,admin])assert.equal((await readLogistics(user,'readiness',winnerRun)).status,403);
   assert.equal((await readLogistics(null,'readiness',winnerRun)).status,401);
   assert.equal((await readLogistics(ops,'readiness',randomUUID())).status,404);
   console.log('DEV08 READINESS PASS — per-order coverage and dispatch, empty run, isolation, indicative only');
   console.log('DEV08 PREPARATION PASS — exact confirmed-line quantities, dispatch ledger, assignment and role isolation');
   for(const user of [finance,admin,customer]){
     const direct=await user.client.from('delivery_assignments').select('*');assert.ok(!direct.error);assert.deepEqual(direct.data,[]);
   }
   const prohibited=await ops.client.from('delivery_runs').update({status:'depart'}).eq('id',run.id);assert.ok(prohibited.error);
   const remove=await ops.client.from('delivery_assignments').delete().eq('id',winnerAssignment.id);assert.ok(remove.error);
   assert.deepEqual(await stock(),beforeStock);
   const logisticsBrowser=await chromium.launch();
   try{
     for(const user of [customer,finance,admin]){
       const context=await logisticsBrowser.newContext({viewport:{width:390,height:844}});
       await context.addCookies([...user.jar].map(([name,value])=>({name,value,url:origin,httpOnly:true,sameSite:'Lax'})));
       const page=await context.newPage();
       await page.goto(origin+'/staff/logistics');
       await page.getByRole('alert').filter({hasText:'Accès refusé'}).waitFor();
       assert.equal(await page.getByRole('table',{name:'Données logistiques'}).count(),0);
       await context.close();
     }
     const context=await logisticsBrowser.newContext({viewport:{width:390,height:844}});
     await context.addCookies([...ops.jar].map(([name,value])=>({name,value,url:origin,httpOnly:true,sameSite:'Lax'})));
     const page=await context.newPage();
     await page.goto(origin+'/staff/logistics');
     await page.getByRole('button',{name:'Créer une zone',exact:true}).click();
     await page.getByLabel('Code zone',{exact:true}).fill('CI_UI_ZONE');
     await page.getByLabel('Nom de la zone',{exact:true}).fill('Zone UI fictive');
     await page.getByRole('button',{name:'Confirmer la planification',exact:true}).click();
     await page.getByText('Planification enregistrée.',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Tournées',exact:true}).click();
     await page.getByRole('button',{name:'Créer une tournée',exact:true}).click();
     await page.getByLabel('Zone',{exact:true}).selectOption(zone.id);
     await page.getByLabel('Nom de la tournée',{exact:true}).fill('Tournée UI fictive');
     await page.getByLabel('Début (heure de Dakar)',{exact:true}).fill(runPayload.starts_at.slice(0,16));
     await page.getByLabel('Fin (heure de Dakar)',{exact:true}).fill(runPayload.ends_at.slice(0,16));
     await page.getByRole('button',{name:'Confirmer la planification',exact:true}).click();
     await page.getByText('Planification enregistrée.',{exact:true}).waitFor();
     await page.getByRole('row').filter({hasText:'Tournée UI fictive'}).getByRole('button',{name:'Voir les commandes',exact:true}).click();
     await page.getByRole('button',{name:'Affecter une commande',exact:true}).click();
     const options=page.getByLabel('Commande confirmée',{exact:true});
     assert.equal(await options.locator('option[value="'+order.id+'"]').count(),0);
     const remaining=await ops.client.from('confirmed_orders').select('id').neq('id',order.id).limit(1).single();
     assert.ok(!remaining.error);
     await options.selectOption(remaining.data.id);
     await page.getByRole('button',{name:'Confirmer la planification',exact:true}).click();
     await page.getByText('Planification enregistrée.',{exact:true}).waitFor();
     await page.getByRole('table',{name:'Données logistiques'}).getByText(remaining.data.id,{exact:true}).waitFor();
     await page.getByRole('button',{name:'Synthèse de préparation',exact:true}).click();
     await page.getByRole('heading',{name:'Synthèse de préparation',exact:true}).waitFor();
     await page.getByRole('table',{name:'Données logistiques'}).getByText('Sortie complète',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Voir la préparation',exact:true}).click();
     await page.getByRole('heading',{name:'Préparation de la commande',exact:true}).waitFor();
     await page.getByRole('columnheader',{name:'À sortir',exact:true}).waitFor();
     await page.getByRole('button',{name:'Retour aux commandes',exact:true}).click();
     await page.getByRole('button',{name:'Modifier l’affectation',exact:true}).click();
     await page.getByLabel('Nouvelle affectation',{exact:true}).selectOption('withdraw');
     await page.getByLabel('Motif du changement',{exact:true}).fill('Fixture retrait UI');
     await page.getByRole('button',{name:'Confirmer la planification',exact:true}).click();
     await page.getByText('Planification enregistrée.',{exact:true}).waitFor();
     await page.getByText('Aucune donnée disponible.',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Affecter une commande',exact:true}).click();
     await page.getByLabel('Commande confirmée',{exact:true}).selectOption(remaining.data.id);
     await page.getByLabel('Motif (obligatoire si réaffectation après retrait)',{exact:true}).fill('Fixture réaffectation UI');
     await page.getByRole('button',{name:'Confirmer la planification',exact:true}).click();
     await page.getByText('Planification enregistrée.',{exact:true}).waitFor();
     await page.getByRole('table',{name:'Données logistiques'}).getByText(remaining.data.id,{exact:true}).waitFor();
     await page.getByRole('button',{name:'Historique des affectations',exact:true}).click();
     await page.getByRole('heading',{name:'Historique des affectations',exact:true}).waitFor();
     await page.getByText('Fixture retrait UI',{exact:true}).waitFor();
     await page.getByText('Fixture réaffectation UI',{exact:true}).waitFor();
     assert.equal(await page.getByRole('table',{name:'Données logistiques'}).locator('tbody tr').count(),2);
     await page.getByRole('button',{name:'Retour aux commandes',exact:true}).click();
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
     await page.getByRole('button',{name:'Synthèse de préparation',exact:true}).click();
     await page.getByRole('button',{name:'Enregistrer le départ',exact:true}).click();
     await page.getByLabel('Motif du départ',{exact:true}).fill('Fixture départ UI');
     await page.getByRole('checkbox',{name:'Je confirme le départ physique des marchandises de ce manifeste.'}).check();
     await page.getByRole('button',{name:'Confirmer le départ',exact:true}).click();
     await page.getByText('Tournée partie : affectations verrouillées.',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Retour aux commandes',exact:true}).click();
     await page.getByRole('table',{name:'Données logistiques'}).getByText(remaining.data.id,{exact:true}).waitFor();
     assert.equal(await page.getByRole('button',{name:'Modifier l’affectation',exact:true}).count(),0);
     assert.equal(await page.getByRole('button',{name:'Affecter une commande',exact:true}).count(),0);
     await page.getByRole('button',{name:'Synthèse des livraisons',exact:true}).click();
     await page.getByRole('button',{name:'Voir la livraison',exact:true}).click();
     await page.getByRole('button',{name:'Enregistrer une livraison ou un incident',exact:true}).click();
     await page.getByLabel('Type d’événement',{exact:true}).selectOption('incident');
     await page.getByLabel('Motif ou constat',{exact:true}).fill('Fixture incident UI');
     await page.getByRole('checkbox',{name:'Je confirme les informations constatées sur le terrain.'}).check();
     await page.getByRole('button',{name:'Confirmer l’événement',exact:true}).click();
     await page.getByRole('table',{name:'Journal des livraisons'}).getByText('Fixture incident UI',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Enregistrer une livraison ou un incident',exact:true}).click();
     await page.getByLabel('Quantité livrée',{exact:true}).fill('1');
     await page.getByLabel('Motif ou constat',{exact:true}).fill('Fixture livraison UI');
     await page.getByRole('checkbox',{name:'Je confirme les informations constatées sur le terrain.'}).check();
     await page.getByRole('button',{name:'Confirmer l’événement',exact:true}).click();
     await page.getByRole('table',{name:'Journal des livraisons'}).getByText('Fixture livraison UI',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Retour aux livraisons',exact:true}).click();
     await page.getByRole('button',{name:'Clôturer la tournée',exact:true}).click();
     await page.getByLabel('Motif de clôture',{exact:true}).fill('Fixture clôture UI');
     await page.getByRole('checkbox',{name:'Je confirme la clôture de cette tournée après vérification des livraisons.'}).check();
     await page.getByRole('button',{name:'Confirmer la clôture',exact:true}).click();
     await page.getByText('Tournée clôturée : journal en lecture seule.',{exact:true}).waitFor();
     await page.getByRole('button',{name:'Voir la livraison',exact:true}).click();
     await page.getByRole('table',{name:'Journal des livraisons'}).getByText('Fixture livraison UI',{exact:true}).waitFor();
     assert.equal(await page.getByRole('button',{name:'Enregistrer une livraison ou un incident',exact:true}).count(),0);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
     await context.close();
     console.log('DEV08 DELIVERY UI PASS — incident, complete delivery, closure and mobile');
     console.log('DEV08 DEPARTURE UI PASS — explicit physical confirmation, state and frozen assignments, mobile');
     console.log('DEV08 ASSIGNMENT UI PASS — withdraw, restore, change history, mobile');
   }finally{await logisticsBrowser.close()}
   assert.deepEqual(await stock(),beforeStock);
   const move={resource:'assignment-change',order_id:order.id,from_run_id:winnerRun,to_run_id:wrongRun,prior_seq:0,reason:'Fixture déplacement',request_key:randomUUID()};
   for(const user of [finance,admin,customer])assert.equal((await writeLogistics(user,move)).status,403);
   const moves=await Promise.all([writeLogistics(ops,move),writeLogistics(ops,{...move,to_run_id:null,request_key:randomUUID()})]);
   assert.deepEqual(moves.map(x=>x.status).sort(),[201,409]);
   const changed=moves.find(x=>x.status===201).body['assignment-change'];
   const winningPayload=changed.to_run_id===null?{...move,to_run_id:null,request_key:changed.request_key}:move;
   assert.equal((await writeLogistics(ops,winningPayload)).status,200);
   assert.equal((await writeLogistics(ops,{...move,request_key:randomUUID()})).status,409);
   const active=await ops.client.from('delivery_assignment_state').select('run_id,revision').eq('order_id',order.id).single();
   assert.ok(!active.error);assert.equal(active.data.run_id,changed.to_run_id);assert.equal(active.data.revision,1);
   const restored=await writeLogistics(ops,{...move,from_run_id:changed.to_run_id,to_run_id:winnerRun,prior_seq:1,reason:'Fixture restauration',request_key:randomUUID()});
   assert.equal(restored.status,201);
   assert.equal((await prepRead(ops)).status,200);
   const historyResponse=await fetch(origin+logistics+'?resource=assignment-history&order='+order.id,{headers:{Cookie:[...ops.jar].map(([k,v])=>k+'='+v).join('; ')}});
   assert.equal(historyResponse.status,200);const changes=await historyResponse.json();assert.equal(changes.changes.length,2);assert.equal(changes.initial.run_id,winnerRun);
   const immutable=await ops.client.from('delivery_assignment_changes').delete().eq('id',changed.id);assert.ok(immutable.error);
   for(const user of [finance,admin,customer]){const hidden=await user.client.from('delivery_assignment_state').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);}
   assert.deepEqual(await stock(),beforeStock);
   const departure={resource:'departure',run_id:winnerRun,expected_assignments:[{order_id:order.id,revision:2}],reason:'Fixture départ',request_key:randomUUID()};
   assert.equal((await writeLogistics(ops,{...departure,expected_assignments:[{order_id:order.id,revision:1}]})).status,409);
   assert.equal((await writeLogistics(ops,{...departure,run_id:wrongRun})).status,409);
   for(const user of [finance,admin,customer])assert.equal((await writeLogistics(user,departure)).status,403);
   const againstMove={...move,from_run_id:winnerRun,to_run_id:null,prior_seq:2,request_key:randomUUID(),reason:'Fixture concurrence départ'};
   const departureRace=await Promise.all([writeLogistics(ops,departure),writeLogistics(ops,againstMove)]);
   assert.deepEqual(departureRace.map(x=>x.status).sort(),[201,409]);
   let confirmedDeparture=departure;
   if(departureRace[0].status===409){
     const again=await writeLogistics(ops,{...move,from_run_id:null,to_run_id:winnerRun,prior_seq:3,request_key:randomUUID()});
     assert.equal(again.status,201);
     confirmedDeparture={...departure,expected_assignments:[{order_id:order.id,revision:4}],request_key:randomUUID()};
     assert.equal((await writeLogistics(ops,confirmedDeparture)).status,201);
   }
   const repeat=await writeLogistics(ops,confirmedDeparture);assert.equal(repeat.status,200);
   const departureId=repeat.body.departure.id;
   assert.equal((await writeLogistics(ops,{...confirmedDeparture,reason:'Modification'})).status,409);
   const freeze=await writeLogistics(ops,{...move,from_run_id:winnerRun,to_run_id:wrongRun,prior_seq:confirmedDeparture.expected_assignments[0].revision,request_key:randomUUID()});assert.equal(freeze.status,409);
   const manifests=await readLogistics(ops,'departure',winnerRun);assert.equal(manifests.status,200);
   assert.equal(manifests.body.departure.id,departureId);assert.equal(manifests.body.departure.manifest.length,1);assert.equal(manifests.body.departure.manifest[0].dispatched_quantity,2);
   assert.equal((await readLogistics(ops,'run')).body.runs.find(row=>row.id===winnerRun).status,'partie');
   // A fresh confirmed order has never been assigned or dispatched.
   const unpreparedRequest=await customer.client.from('order_requests').insert({customer_id:company,request_key:randomUUID(),request_items:[{packaging_id:pkg,quantity:1,expected_amount_xof:current.data.amount_xof}]}).select('id').single();
   assert.ok(!unpreparedRequest.error);
   const unpreparedOffer=(await confirm(ops,{...proposal,order_request_id:unpreparedRequest.data.id,request_key:randomUUID(),expires_at:new Date(Date.now()+3600000).toISOString()},201)).body.offer;
   const unpreparedOrder=(await confirm(customer,{resource:'accept',offer_id:unpreparedOffer.id,request_key:randomUUID()},201)).body.order;
   const initialFrozen=await writeLogistics(ops,{resource:'assignment',run_id:winnerRun,order_id:unpreparedOrder.id,request_key:randomUUID()});
   assert.equal(initialFrozen.status,409);
   const unpreparedAssignment=await writeLogistics(ops,{resource:'assignment',run_id:wrongRun,order_id:unpreparedOrder.id,request_key:randomUUID()});
   assert.equal(unpreparedAssignment.status,201);
   const incompleteDeparture={resource:'departure',run_id:wrongRun,expected_assignments:[{order_id:unpreparedOrder.id,revision:0}],reason:'Fixture sortie incomplète',request_key:randomUUID()};
   assert.equal((await writeLogistics(ops,incompleteDeparture)).status,409);
   const destinationFrozen=await writeLogistics(ops,{resource:'assignment-change',order_id:unpreparedOrder.id,from_run_id:wrongRun,to_run_id:winnerRun,prior_seq:0,reason:'Fixture destination partie',request_key:randomUUID()});
   assert.equal(destinationFrozen.status,409);
   const wrongState=await readLogistics(ops,'assignment',wrongRun);assert.equal(wrongState.body.assignments[0].order_id,unpreparedOrder.id);
   assert.equal((await readLogistics(ops,'departure',wrongRun)).status,404);
   const runState=await readLogistics(ops,'assignment',winnerRun);assert.equal(runState.body.run.status,'partie');assert.deepEqual(runState.body.order_options,[]);
   const removeDeparture=await ops.client.from('delivery_departures').delete().eq('id',departureId);assert.ok(removeDeparture.error);
   for(const user of [finance,admin,customer]){assert.equal((await readLogistics(user,'departure',winnerRun)).status,403);const hidden=await user.client.from('delivery_departures').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);}
   assert.deepEqual(await stock(),beforeStock);
   const delivered={resource:'delivery-event',run_id:winnerRun,order_id:order.id,packaging_id:pkg,action:'delivered',quantity:1,reason:'Fixture réception client',request_key:randomUUID()};
   const closure={resource:'delivery-close',run_id:winnerRun,reason:'Fixture clôture',request_key:randomUUID()};
   const deliveryRead=async(user,run=winnerRun,id=order.id)=>fetch(origin+logistics+'?resource=delivery-progress&run='+run+'&order='+id,{headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):''}});
   assert.equal((await writeLogistics(ops,closure)).status,409);
   assert.equal((await writeLogistics(ops,{...delivered,run_id:wrongRun,order_id:unpreparedOrder.id})).status,409);
   assert.equal((await writeLogistics(ops,{...delivered,packaging_id:randomUUID()})).status,409);
   assert.equal((await writeLogistics(ops,{...delivered,quantity:3})).status,409);
   for(const user of [finance,admin,customer]){
     assert.equal((await writeLogistics(user,delivered)).status,403);
     assert.equal((await writeLogistics(user,closure)).status,403);
     assert.equal((await deliveryRead(user)).status,403);
   }
   const trackingBefore=(await confirm(customer,null,200)).body.tracking;assert.equal(trackingBefore.status,'departed');assert.equal(trackingBefore.lines[0].delivered_quantity,0);
   assert.equal((await confirm(ops,null,200)).body.tracking,null);
   const trackingDirect=await customer.client.from('customer_delivery_tracking').select('*').eq('order_id',order.id).single();assert.ok(!trackingDirect.error);assert.equal(trackingDirect.data.dispatched_quantity,2);
   const forgedTracking=await customer.client.from('customer_delivery_tracking').update({delivered_quantity:2}).eq('order_id',order.id);assert.ok(forgedTracking.error);
   const forgedOpsTracking=await ops.client.from('customer_delivery_tracking').update({delivered_quantity:2}).eq('order_id',order.id);assert.ok(forgedOpsTracking.error);
   const stranger=await fixture('tracking-stranger',null);
   try{
    const otherCompany=randomUUID();
    sql(`insert into public.customers(id,business_name,segment,active) values ('${otherCompany}','Tracking isolation fixture','grossiste',true); insert into public.customer_memberships(customer_id,user_id,active) values ('${otherCompany}','${stranger.id}',true);`);
    await confirm(stranger,null,404);
    const hidden=await stranger.client.from('customer_delivery_tracking').select('*').eq('order_id',order.id);assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);
   }finally{await stranger.client.auth.signOut({scope:'local'});}
   const incident={...delivered,action:'incident',quantity:0,reason:'Fixture incident',request_key:randomUUID()};
   assert.equal((await writeLogistics(ops,incident)).status,201);
   const partial=await Promise.all([writeLogistics(ops,delivered),writeLogistics(ops,delivered)]);
   assert.deepEqual(partial.map(r=>r.status).sort(),[200,201]);
   const progress=await deliveryRead(ops);assert.equal(progress.status,200);
   const progressLine=(await progress.json()).delivery_progress[0];
   assert.equal(progressLine.delivered_quantity,1);assert.equal(progressLine.remaining_quantity,1);assert.equal(progressLine.incident_count,1);
   const customerPartial=(await confirm(customer,null,200)).body.tracking;assert.equal(customerPartial.status,'partial');assert.equal(customerPartial.lines[0].delivered_quantity,1);assert.deepEqual(Object.keys(customerPartial.lines[0]).sort(),['packaging_id','dispatched_quantity','delivered_quantity','departed_at','last_delivery_at'].sort());
   if(process.env.MASSASSI_COST_ENABLED==='1'){
     const e=await finance.client.from('finance_line_economics').select('*').eq('order_id',order.id).single();assert.ok(!e.error,JSON.stringify(e.error));assert.equal(e.data.delivered_value_xof,1500);assert.equal(e.data.delivered_cost_xof,720);assert.equal(e.data.indicative_goods_margin_xof,780);assert.equal(e.data.margin_status,'known_cost');
   }
   const partialSummary=await readLogistics(ops,'delivery-summary',winnerRun);assert.equal(partialSummary.status,200);assert.equal(partialSummary.body.delivery_summary[0].delivery_status,'Partielle');
   for(const user of [finance,admin,customer])assert.equal((await readLogistics(user,'delivery-summary',winnerRun)).status,403);
   assert.equal((await writeLogistics(ops,closure)).status,409);
   const last=await Promise.all([writeLogistics(ops,{...delivered,request_key:randomUUID()}),writeLogistics(ops,{...delivered,request_key:randomUUID()})]);
   assert.deepEqual(last.map(r=>r.status).sort(),[201,409]);
   const closed=await Promise.all([writeLogistics(ops,closure),writeLogistics(ops,closure)]);
   assert.deepEqual(closed.map(r=>r.status).sort(),[200,201]);
   const full=await deliveryRead(ops);assert.equal(full.status,200);const fullData=await full.json();
   assert.equal(fullData.run.status,'cloturee');assert.equal(fullData.delivery_progress[0].remaining_quantity,0);
   assert.equal((await writeLogistics(ops,{...incident,request_key:randomUUID()})).status,409);
   assert.equal((await writeLogistics(ops,delivered)).status,200);
   const immutableDelivery=await ops.client.from('delivery_events').delete().eq('id',partial[0].body['delivery-event'].id);assert.ok(immutableDelivery.error);
   for(const user of [finance,admin,customer]){const hidden=await user.client.from('delivery_progress_lines').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);}
   assert.deepEqual(await stock(),beforeStock);
   if(process.env.MASSASSI_COST_ENABLED==='1'){
     const e=await finance.client.from('finance_line_economics').select('*').eq('order_id',order.id).single();assert.ok(!e.error,JSON.stringify(e.error));assert.equal(e.data.delivered_value_xof,3000);assert.equal(e.data.delivered_cost_xof,1440);assert.equal(e.data.indicative_goods_margin_xof,1560);
     const beforeMixed=await stock();
     const mixedRequest=await customer.client.from('order_requests').insert({customer_id:company,request_key:randomUUID(),request_items:[{packaging_id:pkg,quantity:2,expected_amount_xof:current.data.amount_xof}]}).select('id').single();assert.ok(!mixedRequest.error);
     const mixedOffer=(await confirm(ops,{...proposal,order_request_id:mixedRequest.data.id,request_key:randomUUID(),expires_at:new Date(Date.now()+3600000).toISOString()},201)).body.offer;
     const mixedOrder=(await confirm(customer,{resource:'accept',offer_id:mixedOffer.id,request_key:randomUUID()},201)).body.order;
     const costIntent=(await call(ops,{...draft,quantity:2,proposed_unit_cost_xof:800,request_key:randomUUID()},201)).body.intention;
     const costPurchase=(await call(ops,{...buy,intention_id:costIntent.id,unit_cost_xof:800,external_reference:'CI-COST-MIXED',request_key:randomUUID()},201)).body.purchase;
     const costReceipt=(await call(ops,{resource:'receipt',purchase_id:costPurchase.id,accepted_quantity:2,rejected_quantity:0,rejection_reason:null,request_key:randomUUID()},201)).body.receipt;
     assert.ok(beforeMixed.find(x=>x.receipt_id===lot4.receipt_id).available_quantity>=1);
     for(const receipt_id of [lot4.receipt_id,costReceipt.id]){
       const event={...evt,receipt_id,order_id:mixedOrder.id,quantity:1,request_key:randomUUID()};
       await call(ops,event,201);await call(ops,{...event,action:'dispatch',request_key:randomUUID()},201);
     }
     const newRun=await writeLogistics(ops,{resource:'run',zone_id:runState.body.run.zone_id??(await readLogistics(ops,'zone')).body.zones[0].id,label:'Fixture coûts mixtes',starts_at:new Date(Date.now()+86400000).toISOString(),ends_at:new Date(Date.now()+90000000).toISOString(),request_key:randomUUID()});assert.equal(newRun.status,201);
     const mixedRun=newRun.body.run.id;
     assert.equal((await writeLogistics(ops,{resource:'assignment',run_id:mixedRun,order_id:mixedOrder.id,request_key:randomUUID()})).status,201);
     assert.equal((await writeLogistics(ops,{resource:'departure',run_id:mixedRun,expected_assignments:[{order_id:mixedOrder.id,revision:0}],reason:'Fixture départ coûts mixtes',request_key:randomUUID()})).status,201);
     const mixedDelivery={...delivered,run_id:mixedRun,order_id:mixedOrder.id,request_key:randomUUID()};
     assert.equal((await writeLogistics(ops,mixedDelivery)).status,201);
     const ambiguous=await finance.client.from('finance_line_economics').select('*').eq('order_id',mixedOrder.id).single();assert.ok(!ambiguous.error,JSON.stringify(ambiguous.error));assert.equal(ambiguous.data.dispatched_cost_xof,1520);assert.equal(ambiguous.data.delivered_value_xof,1500);assert.equal(ambiguous.data.delivered_cost_xof,null);assert.equal(ambiguous.data.indicative_goods_margin_xof,null);assert.equal(ambiguous.data.margin_status,'ambiguous_cost');
     assert.equal((await writeLogistics(ops,{...mixedDelivery,request_key:randomUUID()})).status,201);
     const complete=await finance.client.from('finance_line_economics').select('*').eq('order_id',mixedOrder.id).single();assert.ok(!complete.error);assert.equal(complete.data.delivered_cost_xof,1520);assert.equal(complete.data.indicative_goods_margin_xof,1480);assert.equal(complete.data.margin_status,'known_cost');
     console.log('DEV09 COST MARGIN PASS — real purchase costs, partial/full, ambiguous mixed lots, role/AAL isolation and immutable projections');
   }
   const customerFull=(await confirm(customer,null,200)).body.tracking;assert.equal(customerFull.status,'delivered');assert.equal(customerFull.lines[0].delivered_quantity,2);
   for(const user of [ops,finance,admin]){const hidden=await user.client.from('customer_delivery_tracking').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);}
   const customerBrowser=await chromium.launch();
   try{
    const ctx=await customerBrowser.newContext({viewport:{width:390,height:844}});
    await ctx.addCookies([...customer.jar].map(([name,value])=>({name,value,url:origin,httpOnly:true,sameSite:'Lax'})));
    const page=await ctx.newPage();await page.goto(origin+'/order-offer?request='+rid);
    const section=page.getByRole('region',{name:'Suivi de ma commande'});
    await section.getByText('Livraison complète',{exact:true}).waitFor();
    await section.getByText('2 / 2 conditionnement(s) livré(s)',{exact:true}).waitFor();
    assert.equal(await page.getByText('Fixture incident',{exact:true}).count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
    await ctx.close();
   }finally{await customerBrowser.close();}
   console.log('DEV08 CUSTOMER TRACKING PASS — owner-only, departed/partial/full, no internal fields, immutable projection and mobile');
   console.log('DEV08 DELIVERY PASS — manifest ceiling, incident, partial/full, concurrent final delivery, closure, replay and unchanged stock');
   console.log('DEV08 DEPARTURE PASS — stale/empty manifest, race with withdrawal, replay, frozen assignments, role isolation and stock unchanged');
   console.log('DEV08 ASSIGNMENT CHANGES PASS — atomic predecessor, move/withdraw, restore, replay, immutable history, no stock mutation');
   console.log('DEV08 LOGISTICS UI PASS — zone, draft run, confirmed order assignment, mobile, role isolation');
   console.log('DEV08 PLANNING PASS — zones, draft windows, confirmed-only assignment, concurrency, retry, role isolation, no stock mutation');
 }
 if(process.env.MASSASSI_FINANCE_ENABLED==='1'){
   const financialStock=await stock();
   const readBalance=async()=>{const r=await finance.client.from('finance_order_balances').select('*').eq('order_id',order.id).single();assert.ok(!r.error,JSON.stringify(r.error));return r.data;};
   const opening=await readBalance();assert.equal(opening.total_xof,3200);assert.equal(opening.remaining_xof,3200);assert.equal(opening.reconciled_xof,0);assert.equal(opening.payment_status,'non_rapproche');
   const customerPaymentEnabled=process.env.MASSASSI_CUSTOMER_PAYMENT_ENABLED==='1';
   const verifyCustomerPayment=async(net,remaining,status)=>{
     const r=await confirm(customer,null,200);
     assert.deepEqual(r.body.payment,{total_xof:'3200',reconciled_xof:net,remaining_xof:remaining,status});
   };
   if(customerPaymentEnabled){
     await verifyCustomerPayment('0','3200','non_rapproche');
     assert.equal((await confirm(ops,null,200)).body.payment,null);
     for(const user of [ops,finance,admin]){const r=await user.client.from('customer_payment_balances').select('*');assert.ok(!r.error);assert.deepEqual(r.data,[]);}
     const forged=await customer.client.from('customer_payment_balances').update({reconciled_xof:3200}).eq('order_id',order.id);assert.ok(forged.error);
     const stranger=await fixture('payment-stranger',null);
     try{
       const otherCompany=randomUUID();
       sql(`insert into public.customers(id,business_name,segment,active) values ('${otherCompany}','Payment isolation fixture','grossiste',true); insert into public.customer_memberships(customer_id,user_id,active) values ('${otherCompany}','${stranger.id}',true);`);
       await confirm(stranger,null,404);
       const hidden=await stranger.client.from('customer_payment_balances').select('*').eq('order_id',order.id);assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);
     }finally{await stranger.client.auth.signOut({scope:'local'});}
   }
   const event={order_id:order.id,action:'receipt',amount_xof:1200,method:'mobile_money',internal_reference:'CI-RECEIPT-1',corrects_id:null,reason:'Fixture rapprochement',request_key:randomUUID()};
   const write=(user,body)=>user.client.from('finance_payment_events').insert(body).select('id,amount_xof,action').single();
   for(const user of [ops,admin,customer]){
     const hidden=await user.client.from('finance_order_balances').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);
     const denied=await write(user,event);assert.ok(denied.error);
   }
   const forged=await finance.client.from('finance_order_amounts').update({subtotal_xof:1}).eq('order_id',order.id);assert.ok(forged.error);
   const tooMuch=await write(finance,{...event,amount_xof:3201});assert.equal(tooMuch.error?.code,'22023');
   const firstReceipt=await write(finance,event);assert.ok(!firstReceipt.error,JSON.stringify(firstReceipt.error));
   const duplicate=await write(finance,{...event,request_key:randomUUID()});assert.equal(duplicate.error?.code,'23505');
   const replayRaw=await write(finance,{...event,internal_reference:'CI-RECEIPT-REPLAY'});assert.equal(replayRaw.error?.code,'23505');
   const partialBalance=await readBalance();assert.equal(partialBalance.reconciled_xof,1200);assert.equal(partialBalance.remaining_xof,2000);assert.equal(partialBalance.payment_status,'partiel');
   if(customerPaymentEnabled)await verifyCustomerPayment('1200','2000','partiel');
   const correction={...event,action:'correction',amount_xof:200,corrects_id:firstReceipt.data.id,internal_reference:'CI-CORRECTION-1',reason:'Fixture correction erronée',request_key:randomUUID()};
   assert.equal((await write(finance,{...correction,method:'cash'})).error?.code,'22023');
   assert.equal((await write(finance,{...correction,amount_xof:1201})).error?.code,'22023');
   const corrected=await write(finance,correction);assert.ok(!corrected.error,JSON.stringify(corrected.error));
   assert.equal((await readBalance()).remaining_xof,2200);
   if(customerPaymentEnabled)await verifyCustomerPayment('1000','2200','partiel');
   assert.equal((await write(finance,{...correction,amount_xof:1001,internal_reference:'CI-CORRECTION-OVER',request_key:randomUUID()})).error?.code,'22023');
   const race=await Promise.all([1,2].map(n=>write(finance,{...event,amount_xof:2200,internal_reference:'CI-FINAL-'+n,request_key:randomUUID()})));
   assert.equal(race.filter(r=>!r.error).length,1);assert.equal(race.filter(r=>r.error?.code==='22023').length,1);
   const full=await readBalance();assert.equal(full.reconciled_xof,3200);assert.equal(full.remaining_xof,0);assert.equal(full.payment_status,'rapproche');
   if(customerPaymentEnabled)await verifyCustomerPayment('3200','0','rapproche');
   assert.equal(full.receipts_xof,3400);assert.equal(full.corrections_xof,200);
   const httpFinance=async(user,body=null,query='?resource=balances',site=origin)=>{const r=await fetch(origin+'/api/staff/finance'+query,{method:body?'POST':'GET',headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):'',Origin:site,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});assert.match(r.headers.get('cache-control')??'',/no-store/);return {status:r.status,body:await r.json()};};
   assert.equal((await httpFinance(null)).status,401);
   for(const user of [ops,admin,customer])assert.equal((await httpFinance(user)).status,403);
   const apiBalance=await httpFinance(finance,null,'?order='+order.id);assert.equal(apiBalance.status,200);assert.equal(apiBalance.body.balances[0].total_xof,'3200');assert.equal(apiBalance.body.balances[0].remaining_xof,'0');
   const apiCorrection={...correction,resource:'payment-event',amount_xof:'100',internal_reference:'CI-API-CORRECTION',request_key:randomUUID()};
   assert.equal((await httpFinance(finance,apiCorrection,'','http://evil.invalid')).status,403);
   const apiPair=await Promise.all([httpFinance(finance,apiCorrection),httpFinance(finance,apiCorrection)]);assert.deepEqual(apiPair.map(x=>x.status).sort(),[200,201]);
   assert.equal(apiPair[0].body.event.amount_xof,'100');assert.equal(apiPair[0].body.event.id,apiPair[1].body.event.id);
   assert.equal((await httpFinance(finance,{...apiCorrection,amount_xof:'101'})).status,409);
   if(customerPaymentEnabled)await verifyCustomerPayment('3100','100','partiel');
   assert.equal((await httpFinance(finance,{...apiCorrection,amount_xof:100})).status,400);
   const financeChromium=createRequire(resolve(process.env.MASSASSI_BROWSER_ROOT,'package.json'))('playwright').chromium;
   const browser=await financeChromium.launch();
   try{
    const ctx=await browser.newContext({viewport:{width:390,height:844}});
    await ctx.addCookies([...finance.jar].map(([name,value])=>({name,value,url:origin,httpOnly:true,sameSite:'Lax'})));
    const page=await ctx.newPage();await page.goto(origin+'/staff/finance');
    await page.getByLabel('Référence exacte de commande',{exact:true}).fill(order.id);
    await page.getByRole('button',{name:'Rechercher la commande',exact:true}).click();
    await page.getByRole('button',{name:'Enregistrer un encaissement',exact:true}).click();
    await page.getByLabel('Montant entier (FCFA)',{exact:true}).fill('100');
    await page.getByLabel('Moyen de règlement',{exact:true}).selectOption('cash');
    await page.getByLabel('Référence interne unique',{exact:true}).fill('CI-UI-RECEIPT');
    await page.getByLabel('Motif ou constat',{exact:true}).fill('Fixture encaissement UI');
    await page.getByRole('checkbox',{name:'Je confirme avoir vérifié cette écriture.'}).check();
    await page.getByRole('button',{name:'Confirmer l’écriture',exact:true}).click();
    await page.getByRole('table',{name:'Historique des règlements'}).getByText('CI-UI-RECEIPT',{exact:true}).waitFor();
    assert.equal(await page.getByRole('button',{name:'Enregistrer un encaissement',exact:true}).count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
    await ctx.close();
   }finally{await browser.close();}
   assert.equal((await readBalance()).remaining_xof,0);
   if(process.env.MASSASSI_DASHBOARD_ENABLED==='1'){
     const day=new Date().toISOString().slice(0,10),q='?resource=dashboard&start='+day+'&end='+day;
     const result=await httpFinance(finance,null,q);assert.equal(result.status,200);const d=result.body.dashboard;
     assert.equal(d.integrity_ok,true);assert.equal(d.start,day);assert.equal(d.end,day);assert.equal(d.series.length,1);
     assert.equal(d.flow.receipts_xof,'3500');assert.equal(d.flow.corrections_xof,'300');assert.equal(d.flow.net_xof,'3200');
     assert.equal(d.economics.unknown_lines,'0');assert.equal(typeof d.cohort.confirmed_xof,'string');assert.equal(d.products.length,1);
     assert.equal(BigInt(d.cohort.confirmed_xof),BigInt(d.cohort.reconciled_xof)+BigInt(d.cohort.remaining_xof));
     assert.equal(BigInt(d.economics.delivered_value_xof)-BigInt(d.economics.delivered_cost_xof),BigInt(d.economics.goods_margin_xof));
     const empty=await httpFinance(finance,null,'?resource=dashboard&start=2000-01-01&end=2000-01-02');assert.equal(empty.status,200);assert.equal(empty.body.dashboard.cohort.confirmed_xof,'0');assert.equal(empty.body.dashboard.products.length,0);
     assert.equal((await httpFinance(finance,null,'?resource=dashboard&start=2026-02-30&end=2026-03-02')).status,400);
     assert.equal((await httpFinance(finance,null,'?resource=dashboard&start=2020-01-01&end=2026-01-01')).status,400);
     for(const user of [ops,admin,customer]){
       assert.equal((await httpFinance(user,null,q)).status,403);
       const denied=await user.client.rpc('finance_dashboard',{p_start:day,p_end:day});assert.equal(denied.error?.code,'42501');
     }
     if(process.env.MASSASSI_FINANCE_EXPORT_ENABLED==='1'){
       const exportQuery='?resource=export&start='+day+'&end='+day+'&kind=';
       const download=async(user,kind,actor=user?.id)=>fetch(origin+'/api/staff/finance'+exportQuery+kind,{headers:{Cookie:user?[...user.jar].map(([k,v])=>k+'='+v).join('; '):'',...(actor?{'X-Massassi-Actor':actor}:{})}});
       for(const user of [ops,admin,customer])assert.equal((await download(user,'summary')).status,403);
       assert.equal((await download(null,'summary')).status,401);
       assert.equal((await download(finance,'summary',customer.id)).status,403);
       assert.equal((await download(finance,'bad')).status,400);
       for(const kind of ['summary','flows','products']){
        const res=await download(finance,kind);assert.equal(res.status,200);assert.match(res.headers.get('content-type'),/text\/csv/);assert.match(res.headers.get('cache-control'),/no-store/);assert.match(res.headers.get('content-disposition'),/attachment/);
        const body=await res.text();assert.ok(body.startsWith('debut;fin;fuseau;'));assert.ok(!body.includes('CI-RECEIPT-1'));assert.ok(!body.includes(customer.id));
        if(kind==='summary')assert.ok(body.includes('"net_xof";3200;"XOF";"connu"'));
       }
     }
     const chartBrowser=await financeChromium.launch();try{
       const ctx=await chartBrowser.newContext({viewport:{width:390,height:844}});
       await ctx.addCookies([...finance.jar].map(([name,value])=>({name,value,url:origin,httpOnly:true,sameSite:'Lax'})));
       const page=await ctx.newPage();await page.goto(origin+'/staff/finance');
       const dashboard=page.getByRole('region',{name:'Tableau de bord financier'});
       await dashboard.getByRole('table',{name:'Rentabilité des produits'}).waitFor();
       if(process.env.MASSASSI_FINANCE_EXPORT_ENABLED==='1'){
        const [download]=await Promise.all([page.waitForEvent('download'),dashboard.getByRole('button',{name:'Exporter la synthèse CSV',exact:true}).click()]);
        assert.match(download.suggestedFilename(),/^massassi-finance-summary-/);
        assert.ok(readFileSync(await download.path(),'utf8').includes('"net_xof";3200;"XOF";"connu"'));
       }
       await dashboard.getByLabel('Début de période',{exact:true}).fill('2000-01-01');
       await dashboard.getByLabel('Fin de période',{exact:true}).fill('2000-01-02');
       await dashboard.getByRole('button',{name:'Appliquer la période',exact:true}).click();
       await dashboard.getByText('Aucune ligne confirmée dans la période.',{exact:true}).waitFor();
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
       await ctx.close();
     }finally{await chartBrowser.close();}
     console.log('DEV09 DASHBOARD PASS — exact cohort/flow, period bounds, products, empty data, role isolation and mobile');
   }
   if(customerPaymentEnabled){
     await verifyCustomerPayment('3200','0','rapproche');
     const customerPayBrowser=await financeChromium.launch();
     try{
       const ctx=await customerPayBrowser.newContext({viewport:{width:390,height:844}});
       await ctx.addCookies([...customer.jar].map(([name,value])=>({name,value,url:origin,httpOnly:true,sameSite:'Lax'})));
       const page=await ctx.newPage();await page.goto(origin+'/order-offer?request='+rid);
       const section=page.getByRole('region',{name:'Suivi de mes règlements'});
       await section.getByText('Règlement intégralement rapproché',{exact:true}).waitFor();
       assert.equal(await page.getByText('CI-UI-RECEIPT',{exact:true}).count(),0);
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
       await ctx.close();
     }finally{await customerPayBrowser.close();}
     console.log('DEV09 CUSTOMER PAYMENT PASS — own order only, exact amounts, corrections/replay, no internal details, mobile');
   }
   console.log('DEV09 FINANCE API UI PASS — exact decimal strings, replay, origin, role, mobile receipt');
   const immutable=await finance.client.from('finance_payment_events').delete().eq('id',firstReceipt.data.id);assert.ok(immutable.error);
   assert.deepEqual(await stock(),financialStock);
   sql(`update private.staff_roles set active=false where user_id='${finance.id}' and role='finance';`);
   if(process.env.MASSASSI_COST_ENABLED==='1'){const hidden=await finance.client.from('finance_line_economics').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);}
   const revokedFinance=await finance.client.from('finance_order_balances').select('*');assert.ok(!revokedFinance.error);assert.deepEqual(revokedFinance.data,[]);
   const revokedWrite=await write(finance,{...event,internal_reference:'CI-REVOKED',request_key:randomUUID()});assert.ok(revokedWrite.error);
   console.log('DEV09 FINANCE SQL PASS — projection, role/AAL isolation, partial/complete, correction, concurrent ceiling, immutability and stock unchanged');
 }
 const mutationOffer=await ops.client.from('order_offers').update({terms:'forged'}).eq('id',offer.id);assert.ok(mutationOffer.error);
 const forgedOrder=await customer.client.from('confirmed_orders').insert({offer_id:offer.id,customer_id:company,request_key:randomUUID()});assert.ok(forgedOrder.error);
 sql(`update public.customer_memberships set active=false where user_id='${customer.id}' and customer_id='${company}';`);
 await confirm(customer,accept,403);await confirm(customer,null,404);
 if(process.env.MASSASSI_CUSTOMER_PAYMENT_ENABLED==='1'){const hidden=await customer.client.from('customer_payment_balances').select('*');assert.ok(!hidden.error);assert.deepEqual(hidden.data,[]);}
 if(process.env.MASSASSI_LOGISTICS_ENABLED==='1'){const revokedTracking=await customer.client.from('customer_delivery_tracking').select('*');assert.ok(!revokedTracking.error);assert.deepEqual(revokedTracking.data,[]);}
 console.log('DEV07 CONFIRMATIONS PASS — explicit offer, recalculation, immutable terms, customer acceptance, concurrent retry, isolation and revocation');
 sql(`update public.suppliers set active=false where id='${created.id}';`);
 await call(ops,{...draft,request_key:randomUUID()},403);
 sql(`update private.staff_roles set active=false where user_id='${ops.id}' and role='operations';`);
 await call(ops,null,403,'intentions');
 const revoked=await ops.client.from('purchase_intentions').select('*');assert.ok(!revoked.error);assert.deepEqual(revoked.data,[]);
 console.log('DEV07 PROCUREMENT PASS — supplier registry, AAL2 role isolation, immutable draft, cost null/calculated, idempotency, revocation');
}finally{app.kill();for(const user of [ops,finance,admin,customer])await user.client.auth.signOut({scope:'local'});}
