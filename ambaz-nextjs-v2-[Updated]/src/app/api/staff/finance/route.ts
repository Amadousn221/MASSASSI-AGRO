import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { localServerClient, privateResponse as response } from '@/lib/auth/local-server';
import { financeCsv,reportKind } from '@/lib/finance/csv';
export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const isId=(v:unknown):v is string=>typeof v==='string'&&uuid.test(v);
const balances='order_id,customer_id,subtotal_xof::text,fulfillment_fee_xof::text,total_xof::text,confirmed_at,receipts_xof::text,corrections_xof::text,reconciled_xof::text,remaining_xof::text,payment_status';
const events='id,order_id,action,amount_xof::text,method,internal_reference,corrects_id,reason,request_key,created_at';
const amount=(v:unknown):v is string=>typeof v==='string'&&/^[1-9][0-9]{0,15}$/.test(v)&&BigInt(v)<=BigInt('1000000000000000');
function config(){return process.env.MASSASSI_FINANCE_ENABLED==='1'?getLocalAuthConfig():null;}
async function auth(cfg:NonNullable<ReturnType<typeof config>>){
 const client=await localServerClient(cfg);const session=await client.auth.getUser();const user=session.data.user;
 if(session.error||!user||user.is_anonymous)return {error:response({status:'unauthenticated'},401)} as const;
 const role=await client.from('staff_access').select('role').eq('role','finance').maybeSingle();
 if(role.error)return {error:response({status:'unavailable'},503)} as const;
 if(!role.data)return {error:response({status:'forbidden'},403)} as const;
 return {client,user} as const;
}
export async function GET(request:Request){
 const cfg=config();if(!cfg)return response({status:'unavailable'},503);
 try{
  const a=await auth(cfg);if('error'in a)return a.error;
  const params=new URL(request.url).searchParams;const order=params.get('order');const resource=params.get('resource')??'balances';
  if(resource==='dashboard'||resource==='export'){
   if(process.env.MASSASSI_DASHBOARD_ENABLED!=='1')return response({status:'unavailable'},503);
   const start=params.get('start'),end=params.get('end');
   const valid=(v:string|null):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
   if(!valid(start)||!valid(end)||start<'2000-01-01'||end>'2100-12-31'||start>end||(Date.parse(end)-Date.parse(start))/86400000>365)return response({status:'invalid'},400);
   const kind=params.get('kind');
   if(resource==='export'){
    if(process.env.MASSASSI_FINANCE_EXPORT_ENABLED!=='1')return response({status:'unavailable'},503);
    if(request.headers.get('X-Massassi-Actor')!==a.user.id)return response({status:'actor_changed'},403);
    if(!reportKind(kind))return response({status:'invalid'},400);
   }
   const r=await a.client.rpc('finance_dashboard',{p_start:start,p_end:end});
   if(r.error||!r.data)return response({status:r.error?.code==='42501'?'forbidden':'unavailable'},r.error?.code==='42501'?403:503);
   if(resource==='export'&&reportKind(kind)){
    const csv=financeCsv(r.data,kind);if(csv===null)return response({status:'reduce_period'},409);
    return new Response(csv,{status:200,headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="massassi-finance-'+kind+'-'+start+'-'+end+'.csv"','Cache-Control':'private, no-store, max-age=0',Vary:'Cookie','X-Content-Type-Options':'nosniff'}});
   }
   return response({actor_id:a.user.id,dashboard:r.data},200);
  }
  if(resource==='balances'){
   if(order!==null&&!isId(order))return response({status:'invalid'},400);
   let q=a.client.from('finance_order_balances').select(balances);
   if(order)q=q.eq('order_id',order);
   const r=await q.order('confirmed_at',{ascending:false}).order('order_id').limit(101);
   if(r.error||!r.data)return response({status:'unavailable'},503);
   return response({actor_id:a.user.id,balances:r.data.slice(0,100),truncated:r.data.length>100},200);
  }
  if(resource!=='events'||!isId(order))return response({status:'invalid'},400);
  const b=await a.client.from('finance_order_balances').select(balances).eq('order_id',order).maybeSingle();
  if(b.error)return response({status:'unavailable'},503);
  if(!b.data)return response({status:'not_found'},404);
  const r=await a.client.from('finance_payment_events').select(events).eq('order_id',order).order('created_at',{ascending:false}).order('id').limit(101);
  if(r.error||!r.data)return response({status:'unavailable'},503);
  return response({actor_id:a.user.id,balance:b.data,events:r.data.slice(0,100),truncated:r.data.length>100},200);
 }catch{return response({status:'unavailable'},503);}
}
export async function POST(request:Request){
 const cfg=config();if(!cfg)return response({status:'unavailable'},503);
 if(request.headers.get('origin')!==cfg.origin)return response({status:'forbidden'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return response({status:'invalid'},415);
 try{
  const a=await auth(cfg);if('error'in a)return a.error;
  const actor=request.headers.get('X-Massassi-Actor');if(actor!==null&&actor!==a.user.id)return response({status:'actor_changed'},403);
  const raw=await request.text();if(raw.length>8192)return response({status:'invalid'},413);
  let body;try{body=JSON.parse(raw);}catch{return response({status:'invalid'},400);}
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==9||body.resource!=='payment-event'||!isId(body.order_id)||!isId(body.request_key)||!amount(body.amount_xof)||!['receipt','correction'].includes(body.action)||!['cash','mobile_money','bank_transfer','other'].includes(body.method)||typeof body.internal_reference!=='string'||! /^[A-Z0-9][A-Z0-9_-]{0,79}$/.test(body.internal_reference)||typeof body.reason!=='string'||!body.reason.trim()||body.reason.trim().length>300||(body.action==='receipt'?body.corrects_id!==null:!isId(body.corrects_id)))return response({status:'invalid'},400);
  const payload={order_id:body.order_id,action:body.action,amount_xof:body.amount_xof,method:body.method,internal_reference:body.internal_reference,corrects_id:body.corrects_id,reason:body.reason.trim(),request_key:body.request_key};
  const existing=()=>a.client.from('finance_payment_events').select(events).eq('created_by',a.user.id).eq('request_key',payload.request_key).maybeSingle();
  const replay=(row:unknown)=>{const data=row as Record<string,unknown>;return Object.entries(payload).every(([k,v])=>data[k]===v)?response({event:row,replayed:true},200):response({status:'idempotency_conflict'},409);};
  const before=await existing();if(before.error)return response({status:'unavailable'},503);if(before.data)return replay(before.data);
  const inserted=await a.client.from('finance_payment_events').insert(payload).select(events).single();
  if(!inserted.error&&inserted.data)return response({event:inserted.data,replayed:false},201);
  const raced=await existing();if(!raced.error&&raced.data)return replay(raced.data);
  if(inserted.error?.code==='42501')return response({status:'forbidden'},403);
  if(['23505','23503','23514','22023','22003'].includes(inserted.error?.code??''))return response({status:'conflict'},409);
  return response({status:'unavailable'},503);
 }catch{return response({status:'unavailable'},503);}
}
