import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { localServerClient, privateResponse as response } from '@/lib/auth/local-server';

export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const offers='id,order_request_id,customer_id,proposed_prices,snapshot_items,subtotal_xof,fulfillment_fee_xof,total_xof,currency,terms,expires_at,request_key,created_at';
const orders='id,offer_id,customer_id,order_request_id,request_key,accepted_at';
function config(){return process.env.MASSASSI_CONFIRMATIONS_ENABLED==='1'?getLocalAuthConfig():null;}
function normalize(value:unknown){
 if(!Array.isArray(value)||value.length<1||value.length>50)return null;
 const result:{packaging_id:string;amount_xof:number}[]=[];
 for(const x of value){
  if(!x||typeof x!=='object'||Object.keys(x).length!==2||typeof x.packaging_id!=='string'||!uuid.test(x.packaging_id)||
   !Number.isSafeInteger(x.amount_xof)||x.amount_xof<1||x.amount_xof>1000000000)return null;
  result.push({packaging_id:x.packaging_id,amount_xof:x.amount_xof});
 }
 return new Set(result.map(x=>x.packaging_id)).size===result.length?result.sort((a,b)=>a.packaging_id.localeCompare(b.packaging_id)):null;
}
export async function GET(request:Request){
 const cfg=config();if(!cfg)return response({status:'unavailable'},503);
 try{
  const client=await localServerClient(cfg);const auth=await client.auth.getUser();
  if(auth.error||!auth.data.user||auth.data.user.is_anonymous)return response({status:'unauthenticated'},401);
  const id=new URL(request.url).searchParams.get('request');
  if(!id||!uuid.test(id))return response({status:'invalid'},400);
  const original=await client.from('order_requests').select('id,customer_id,snapshot_items,estimated_subtotal_xof,created_at').eq('id',id).maybeSingle();
  if(original.error)return response({status:'unavailable'},503);
  if(!original.data)return response({status:'not_found'},404);
  const offer=await client.from('order_offers').select(offers).eq('order_request_id',id).maybeSingle();
  const order=await client.from('confirmed_orders').select(orders).eq('order_request_id',id).maybeSingle();
  if(offer.error||order.error)return response({status:'unavailable'},503);
  const role=await client.from('staff_access').select('role').eq('role','operations').maybeSingle();
  const member=await client.from('customers').select('id').eq('id',original.data.customer_id).maybeSingle();
  if(role.error||member.error)return response({status:'unavailable'},503);
  let tracking:null|{status:'confirmed'|'departed'|'partial'|'delivered';lines:unknown[]}=null;
  if(process.env.MASSASSI_LOGISTICS_ENABLED==='1'&&member.data&&order.data){
   const result=await client.from('customer_delivery_tracking').select('packaging_id,dispatched_quantity,delivered_quantity,departed_at,last_delivery_at').eq('order_id',order.data.id).order('packaging_id').limit(51);
   if(result.error||!result.data||result.data.length>50)return response({status:'unavailable'},503);
   const lines=result.data;
   const snapshot:unknown=offer.data?.snapshot_items;
   if(lines.length){
    if(!Array.isArray(snapshot)||snapshot.length!==lines.length||lines.some(row=>!snapshot.some(item=>item&&typeof item==='object'&&item.packaging_id===row.packaging_id&&item.quantity===row.dispatched_quantity)||!Number.isSafeInteger(row.delivered_quantity)||row.delivered_quantity<0||row.delivered_quantity>row.dispatched_quantity))return response({status:'unavailable'},503);
   }
   tracking={status:!lines.length?'confirmed':lines.every(row=>row.delivered_quantity===row.dispatched_quantity)?'delivered':lines.some(row=>row.delivered_quantity>0)?'partial':'departed',lines};
  }
  let payment:null|{total_xof:string;reconciled_xof:string;remaining_xof:string;status:'non_rapproche'|'partiel'|'rapproche'}=null;
  if(process.env.MASSASSI_CUSTOMER_PAYMENT_ENABLED==='1'&&member.data&&order.data){
   const r=await client.from('customer_payment_balances').select('total_xof::text,reconciled_xof::text,remaining_xof::text').eq('order_id',order.data.id).maybeSingle();
   if(r.error||!r.data)return response({status:'unavailable'},503);
   const {total_xof,reconciled_xof,remaining_xof}=r.data;
   const valid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9]+$/.test(v);
   if(!valid(total_xof)||!valid(reconciled_xof)||!valid(remaining_xof)||BigInt(total_xof)<=BigInt(0)||BigInt(total_xof)!==BigInt(reconciled_xof)+BigInt(remaining_xof))return response({status:'unavailable'},503);
   payment={total_xof,reconciled_xof,remaining_xof,status:remaining_xof==='0'?'rapproche':reconciled_xof==='0'?'non_rapproche':'partiel'};
  }
  return response({actor_id:auth.data.user.id,request:original.data,can_offer:Boolean(role.data),can_accept:Boolean(member.data),offer:offer.data,order:order.data,tracking,payment},200);
 }catch{return response({status:'unavailable'},503);}
}
export async function POST(request:Request){
 const cfg=config();if(!cfg)return response({status:'unavailable'},503);
 if(request.headers.get('origin')!==cfg.origin)return response({status:'forbidden'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return response({status:'invalid'},415);
 try{
  const client=await localServerClient(cfg);const auth=await client.auth.getUser();const user=auth.data.user;
  if(auth.error||!user||user.is_anonymous)return response({status:'unauthenticated'},401);
  const actor=request.headers.get('X-Massassi-Actor');
  if(actor!==null&&actor!==user.id)return response({status:'actor_changed'},403);
  const raw=await request.text();if(raw.length>32768)return response({status:'invalid'},413);
  let body;try{body=JSON.parse(raw);}catch{return response({status:'invalid'},400);}
  if(!body||typeof body!=='object'||typeof body.request_key!=='string'||!uuid.test(body.request_key))return response({status:'invalid'},400);
  const conflict=(code:string|undefined)=>code==='42501'?response({status:'forbidden'},403):['22023','23505','23503','23514'].includes(code??'')?response({status:'confirmation_conflict'},409):response({status:'unavailable'},503);
  if(body.resource==='offer'){
    if(Object.keys(body).length!==7||typeof body.order_request_id!=='string'||!uuid.test(body.order_request_id)||
      !Number.isSafeInteger(body.fulfillment_fee_xof)||body.fulfillment_fee_xof<0||body.fulfillment_fee_xof>1000000000||
      typeof body.terms!=='string'||!body.terms.trim()||body.terms.trim().length>1000||
      typeof body.expires_at!=='string'||!Number.isFinite(Date.parse(body.expires_at)))return response({status:'invalid'},400);
    const prices=normalize(body.proposed_prices);if(!prices)return response({status:'invalid'},400);
    const role=await client.from('staff_access').select('role').eq('role','operations').maybeSingle();
    if(role.error)return response({status:'unavailable'},503);
    if(!role.data)return response({status:'forbidden'},403);
    const payload={order_request_id:body.order_request_id,proposed_prices:prices,fulfillment_fee_xof:body.fulfillment_fee_xof,terms:body.terms.trim(),expires_at:new Date(body.expires_at).toISOString(),request_key:body.request_key};
    const existing=()=>client.from('order_offers').select(offers).eq('created_by',user.id).eq('request_key',body.request_key).maybeSingle();
    const replay=(row:Record<string,unknown>)=>{
      const same=row.order_request_id===payload.order_request_id&&row.fulfillment_fee_xof===payload.fulfillment_fee_xof&&row.terms===payload.terms&&
       typeof row.expires_at==='string'&&Date.parse(row.expires_at)===Date.parse(payload.expires_at)&&JSON.stringify(normalize(row.proposed_prices))===JSON.stringify(prices);
      return same?response({offer:row,replayed:true},200):response({status:'idempotency_conflict'},409);
    };
    const before=await existing();if(before.error)return response({status:'unavailable'},503);if(before.data)return replay(before.data);
    const result=await client.from('order_offers').insert(payload).select(offers).single();
    if(!result.error&&result.data)return response({offer:result.data,replayed:false},201);
    const raced=await existing();if(!raced.error&&raced.data)return replay(raced.data);
    return conflict(result.error?.code);
  }
  if(body.resource==='accept'){
    if(Object.keys(body).length!==3||typeof body.offer_id!=='string'||!uuid.test(body.offer_id))return response({status:'invalid'},400);
    // Require current membership even on replay (operations read policy alone is not enough).
    const offer=await client.from('order_offers').select('customer_id').eq('id',body.offer_id).maybeSingle();
    if(offer.error)return response({status:'unavailable'},503);
    if(!offer.data)return response({status:'forbidden'},403);
    const member=await client.from('customers').select('id').eq('id',offer.data.customer_id).maybeSingle();
    if(member.error)return response({status:'unavailable'},503);
    if(!member.data)return response({status:'forbidden'},403);
    const existing=()=>client.from('confirmed_orders').select(orders).eq('accepted_by',user.id).eq('request_key',body.request_key).maybeSingle();
    const replay=(row:Record<string,unknown>)=>row.offer_id===body.offer_id?response({order:row,replayed:true},200):response({status:'idempotency_conflict'},409);
    const before=await existing();if(before.error)return response({status:'unavailable'},503);if(before.data)return replay(before.data);
    const result=await client.from('confirmed_orders').insert({offer_id:body.offer_id,request_key:body.request_key}).select(orders).single();
    if(!result.error&&result.data)return response({order:result.data,replayed:false},201);
    const raced=await existing();if(!raced.error&&raced.data)return replay(raced.data);
    return conflict(result.error?.code);
  }
  return response({status:'invalid'},400);
 }catch{return response({status:'unavailable'},503);}
}
