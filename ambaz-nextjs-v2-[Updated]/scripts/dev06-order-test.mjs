import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.MASSASSI_DISPOSABLE_LOCAL,'1');
const cfg=JSON.parse(readFileSync(process.argv[2],'utf8'));
assert.equal(new URL(cfg.API_URL).origin,'http://127.0.0.1:54321');
assert.ok(['127.0.0.1','localhost'].includes(new URL(cfg.DB_URL).hostname));
const sql=input=>execFileSync('psql',['-X','-q','-v','ON_ERROR_STOP=1',cfg.DB_URL],{input,stdio:['pipe','pipe','pipe']}).toString();
const password='Local-test-'+randomBytes(20).toString('hex');
async function auth(path,key,body){
  const r=await fetch(cfg.API_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.ok(r.ok,'Auth fixture HTTP '+r.status);
  return r.json();
}
const users={};
for(const label of ['a','b']){
  const email='dev06-'+label+'@example.invalid';
  const user=await auth('admin/users',cfg.SERVICE_ROLE_KEY,{email,password,email_confirm:true});
  const session=await auth('token?grant_type=password',cfg.ANON_KEY,{email,password});
  const id=user.id??user.user?.id;
  assert.match(id,/^[0-9a-f-]{36}$/);
  users[label]={id,email,token:session.access_token,customer:randomUUID()};
}
sql(`begin;
insert into public.profiles(id,display_name,active) values ('${users.a.id}','DEV06 A',true),('${users.b.id}','DEV06 B',true);
insert into public.customers(id,business_name,segment,active) values ('${users.a.customer}','DEV06 A','grossiste',true),('${users.b.customer}','DEV06 B','revendeur_detaillant',true);
insert into public.customer_memberships(customer_id,user_id,active) values ('${users.a.customer}','${users.a.id}',true),('${users.b.customer}','${users.b.id}',true);
commit;`);
const kg='53000000-0000-4000-8000-000000000001';
const bag='53000000-0000-4000-8000-000000000002';
const hidden='53000000-0000-4000-8000-000000000003';
const origin='http://127.0.0.1:4324';
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','4324'],{env:{...process.env,SUPABASE_LOCAL_URL:'http://127.0.0.1:54321',SUPABASE_LOCAL_PUBLISHABLE_KEY:cfg.PUBLISHABLE_KEY,MASSASSI_LOCAL_APP_ORIGIN:origin,MASSASSI_ORDER_REQUESTS_ENABLED:'1'},stdio:'inherit'});
const endpoint='/api/order-requests';
try{
 let ready=false;
 for(let i=0;i<80;i++){if(app.exitCode!==null)throw Error('app exited');try{if((await fetch(origin+endpoint)).status===401){ready=true;break}}catch{}await delay(500)}
 assert.ok(ready);
 async function login(user){
  const r=await fetch(origin+'/api/account/session',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({email:user.email,password})});
  assert.equal(r.status,200);
  return r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
 }
 const cookieA=await login(users.a),cookieB=await login(users.b);
 async function call(cookie,body,expected,path=endpoint,site=origin){
  const r=await fetch(origin+path,{method:body?'POST':'GET',headers:{Cookie:cookie,Origin:site,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  if(expected!==null)assert.equal(r.status,expected,path);
  assert.match(r.headers.get('cache-control')??'',/no-store/);
  return {status:r.status,body:await r.json()};
 }
 const base={customer_id:users.a.customer,request_key:randomUUID(),request_items:[{packaging_id:kg,quantity:2,expected_amount_xof:1234}]};
 await call('',base,401);
 await call(cookieA,base,403,endpoint,'http://evil.invalid');
 await call(cookieB,base,403);
 const wrongActor = await fetch(origin+endpoint,{method:'POST',headers:{Cookie:cookieA,Origin:origin,'Content-Type':'application/json','X-Massassi-Actor':users.b.id},body:JSON.stringify(base)});
 assert.equal(wrongActor.status,403,'session actor mismatch denied');
 await call(cookieA,{...base,request_items:[{...base.request_items[0],quantity:0}]},400);
 await call(cookieA,{...base,request_items:[{...base.request_items[0],expected_amount_xof:1}]},409);
 await call(cookieA,{...base,request_items:[{packaging_id:hidden,quantity:1,expected_amount_xof:null}]},409);
 const parallel=await Promise.all([call(cookieA,base,null),call(cookieA,base,null)]);
 assert.deepEqual(parallel.map(r=>r.status).sort(),[200,201]);
 const created=parallel[0].body.request;
 assert.equal(parallel[1].body.request.id,created.id);
 assert.equal(created.status,'demande');
 assert.equal(created.estimated_subtotal_xof,2468);
 assert.equal(created.snapshot_items[0].line_subtotal_xof,2468);
 await call(cookieA,{...base,request_items:[{...base.request_items[0],quantity:3}]},409);
 const mixed=await call(cookieA,{...base,request_key:randomUUID(),request_items:[...base.request_items,{packaging_id:bag,quantity:1,expected_amount_xof:null}]},201);
 assert.equal(mixed.body.request.estimated_subtotal_xof,null);
 assert.equal(mixed.body.request.snapshot_items.find(x=>x.packaging_id===bag).amount_xof,null);
 const history=await call(cookieA,null,200,endpoint+'?customer='+users.a.customer);
 assert.equal(history.body.requests.length,2);
 await call(cookieB,null,403,endpoint+'?customer='+users.a.customer);
 assert.deepEqual((await call(cookieB,null,200,endpoint+'?customer='+users.b.customer)).body.requests,[]);
 async function rest(user,method,body,query=''){
  return fetch(cfg.API_URL+'/rest/v1/order_requests'+query,{method,headers:{apikey:cfg.ANON_KEY,Authorization:'Bearer '+user.token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 }
 const directRead=await rest(users.b,'GET',null,'?id=eq.'+created.id);
 assert.equal(directRead.status,200);assert.deepEqual(await directRead.json(),[]);
 for(const [method,body] of [['POST',{...base,request_key:randomUUID(),estimated_subtotal_xof:1}],['PATCH',{status:'confirmee'}],['DELETE',null]]){
  const r=await rest(users.a,method,body,method==='POST'?'':'?id=eq.'+created.id);
  assert.ok([400,401,403].includes(r.status),'direct protected write '+method+' '+r.status);
 }
 // Browser: a genuine server commit whose response is deliberately lost.
 assert.ok(process.env.MASSASSI_BROWSER_ROOT);
 const {chromium}=createRequire(resolve(process.env.MASSASSI_BROWSER_ROOT,'package.json'))('playwright');
 const browser=await chromium.launch();
 try{
   const page=await browser.newPage({viewport:{width:390,height:844}});
   await page.goto(origin+'/login');
   await page.getByLabel('Adresse e-mail',{exact:true}).fill(users.b.email);
   await page.getByLabel('Mot de passe',{exact:true}).fill(password);
   await page.getByRole('button',{name:'Se connecter',exact:true}).click();
   await page.getByText('DEV06 B',{exact:true}).waitFor({state:'visible'});
   await page.goto(origin+'/grocery/product/dev05-product');
   await page.getByRole('button',{name:'Kilogramme test',exact:true}).click();
   await page.getByRole('button',{name:'Ajouter au panier',exact:true}).click();
   await page.getByRole('status').filter({hasText:'Ajouté au panier professionnel.'}).getByRole('link',{name:'Voir le panier'}).click();
   await page.getByRole('heading',{name:'Votre panier',exact:true}).waitFor({state:'visible'});
   await page.getByRole('button',{name:'Increase quantity',exact:true}).click();
   const transmit=page.getByRole('button',{name:'Transmettre la demande',exact:true});
   let committed;
   await page.route('**/api/order-requests',async route=>{
     if(route.request().method()!=='POST')return route.continue();
     const result=await route.fetch();
     assert.equal(result.status(),201);
     committed=(await result.json()).request;
     await route.abort('failed');
   });
   await transmit.click();
   await page.getByRole('alert').filter({hasText:'Transmission non confirmée'}).waitFor({state:'visible'});
   assert.ok(committed?.id);
   assert.equal(committed.estimated_subtotal_xof,2468);
   await page.unroute('**/api/order-requests');
   await page.reload();
   await page.getByRole('button',{name:'Réessayer la demande',exact:true}).click();
   await page.getByText('Demande enregistrée — référence '+committed.id+'. En attente de confirmation.',{exact:true}).waitFor({state:'visible'});
   await page.getByText(committed.id,{exact:true}).waitFor({state:'visible'});
   const bh=await call(cookieB,null,200,endpoint+'?customer='+users.b.customer);
   assert.equal(bh.body.requests.length,1);
   assert.equal(bh.body.requests[0].id,committed.id);
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('massassi-pending-request-v1')),null);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
   await page.close();
   console.log('PASS DEV06 Chromium: login, catalogue, cart, lost response, reload and idempotent retry, own history');
 }finally{await browser.close()}
 sql(`update public.catalog_prices set published=false where packaging_id='${kg}' and published;
 insert into public.catalog_prices(packaging_id,amount_xof,valid_from,published) values ('${kg}',1400,now(),true);`);
 const replay=await call(cookieA,base,200);
 assert.equal(replay.body.request.id,created.id);
 assert.equal(replay.body.request.estimated_subtotal_xof,2468);
 await call(cookieA,{...base,request_key:randomUUID()},409);
 sql(`update public.customer_memberships set active=false where user_id='${users.a.id}';`);
 await call(cookieA,null,403,endpoint+'?customer='+users.a.customer);
 await call(cookieA,base,403);
 console.log('DEV06 REQUESTS PASS — atomic snapshot, null prices, isolation, concurrent retry, conflict, repricing, revocation');
}finally{app.kill()}
