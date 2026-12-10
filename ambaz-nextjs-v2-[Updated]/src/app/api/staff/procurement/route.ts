import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { localServerClient, privateResponse as response } from '@/lib/auth/local-server';

export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const supplierFields='id,code,business_name,active,created_at';
const lossFields='id,receipt_id,quantity,reason,loss_seq,cumulative_loss,request_key,created_at';
const eventFields='id,receipt_id,order_id,packaging_id,action,quantity,reason,lot_seq,line_seq,request_key,created_at';
const purchaseFields='id,intention_id,supplier_id,packaging_id,packaging_label,unit_code,pack_quantity,quantity,unit_cost_xof,total_cost_xof,external_reference,request_key,created_at';
const receiptFields='id,purchase_id,accepted_quantity,rejected_quantity,rejection_reason,receipt_seq,cumulative_accounted,request_key,created_at';
const intentionFields='id,supplier_id,packaging_id,quantity,proposed_unit_cost_xof,estimated_cost_xof,currency,status,request_key,created_at';
function cfg(){return process.env.MASSASSI_PROCUREMENT_ENABLED==='1'?getLocalAuthConfig():null;}
async function authorize(config:NonNullable<ReturnType<typeof cfg>>){
  const client=await localServerClient(config);
  const auth=await client.auth.getUser();
  if(auth.error||!auth.data.user||auth.data.user.is_anonymous)return {error:response({status:'unauthenticated'},401)} as const;
  const role=await client.from('staff_access').select('role').eq('role','operations').maybeSingle();
  if(role.error)return {error:response({status:'unavailable'},503)} as const;
  if(!role.data)return {error:response({status:'forbidden'},403)} as const;
  return {client,user:auth.data.user} as const;
}
export async function GET(request:Request){
  const config=cfg();if(!config)return response({status:'unavailable'},503);
  try{
    const auth=await authorize(config);if('error' in auth)return auth.error;
    const resource=new URL(request.url).searchParams.get('resource');
    if(resource==='stock-lots'){
      const params=new URL(request.url).searchParams;
      const rawPage=params.get('page')??'1',rawLimit=params.get('limit')??'25';
      if(!/^[1-9][0-9]{0,4}$/.test(rawPage)||! /^[1-9][0-9]{0,2}$/.test(rawLimit))return response({status:'invalid'},400);
      const page=Number(rawPage),limit=Number(rawLimit),packaging=params.get('packaging');
      if(page>10000||limit>100||(packaging!==null&&!uuid.test(packaging)))return response({status:'invalid'},400);
      let query=auth.client.from('stock_lot_balances').select('receipt_id,purchase_id,packaging_id,packaging_label,unit_code,pack_quantity,accepted_quantity,lost_quantity,physical_quantity,created_at,reserved_quantity,available_quantity,dispatched_quantity',{count:'exact'});
      if(packaging)query=query.eq('packaging_id',packaging);
      const result=await query.order('created_at',{ascending:false}).order('receipt_id').range((page-1)*limit,page*limit-1);
      if(result.error||!result.data||result.count===null)return response({status:'unavailable'},503);
      const orders=await auth.client.from('confirmed_orders').select('id,offer_id,accepted_at').order('accepted_at',{ascending:false}).order('id').limit(100);
      if(orders.error||!orders.data)return response({status:'unavailable'},503);
      const options:{id:string;packaging_id:string;quantity:number}[]=[];
      if(orders.data.length){
        const offers=await auth.client.from('order_offers').select('id,snapshot_items').in('id',orders.data.map(order=>order.offer_id));
        if(offers.error||!offers.data)return response({status:'unavailable'},503);
        const packs=new Set(result.data.map(lot=>lot.packaging_id));
        for(const order of orders.data){
          const items:unknown=offers.data.find(offer=>offer.id===order.offer_id)?.snapshot_items;
          if(!Array.isArray(items))continue;
          for(const item of items){
            if(item&&typeof item.packaging_id==='string'&&packs.has(item.packaging_id)&&Number.isSafeInteger(item.quantity)&&item.quantity>0)options.push({id:order.id,packaging_id:item.packaging_id,quantity:item.quantity});
          }
        }
      }
      return response({actor_id:auth.user.id,source:'inventory_ledger',stock_lots:result.data,pagination:{page,limit,total:result.count},order_options:options},200);
    }
    if(resource==='stock-history'){
      const id=new URL(request.url).searchParams.get('receipt');
      if(!id||!uuid.test(id))return response({status:'invalid'},400);
      const lot=await auth.client.from('stock_lot_balances').select('receipt_id').eq('receipt_id',id).maybeSingle();
      if(lot.error)return response({status:'unavailable'},503);
      if(!lot.data)return response({status:'not_found'},404);
      const events=await auth.client.from('stock_events').select('id,order_id,action,quantity,reason,created_at,lot_seq').eq('receipt_id',id).order('lot_seq',{ascending:false}).limit(100);
      const legacy=await auth.client.from('stock_losses').select('id,quantity,reason,created_at,loss_seq').eq('receipt_id',id).order('loss_seq',{ascending:false}).limit(100);
      if(events.error||!events.data||legacy.error||!legacy.data)return response({status:'unavailable'},503);
      const rows=[...events.data.map(row=>({...row,source:'journal'})),...legacy.data.map(row=>({id:row.id,order_id:null,action:'loss',quantity:row.quantity,reason:row.reason,created_at:row.created_at,lot_seq:row.loss_seq,source:'historique'}))];
      rows.sort((a,b)=>b.created_at.localeCompare(a.created_at)||b.id.localeCompare(a.id));
      return response({actor_id:auth.user.id,stock_history:rows.slice(0,100)},200);
    }
    if(resource==='received-lots'){
      // Read-only receipt origins; NOT physical or available inventory.
      const params=new URL(request.url).searchParams;
      const rawPage=params.get('page')??'1',rawLimit=params.get('limit')??'25';
      if(!/^[1-9][0-9]{0,4}$/.test(rawPage)||! /^[1-9][0-9]{0,2}$/.test(rawLimit))return response({status:'invalid'},400);
      const page=Number(rawPage),limit=Number(rawLimit);
      if(page>10000||limit>100)return response({status:'invalid'},400);
      const packaging=params.get('packaging');
      if(packaging!==null&&!uuid.test(packaging))return response({status:'invalid'},400);
      let query=auth.client.from('purchase_receipts').select(
        'id,purchase_id,accepted_quantity,created_at,recorded_purchases!inner(packaging_id,packaging_label,unit_code,pack_quantity)',
        {count:'exact'},
      ).gt('accepted_quantity',0);
      if(packaging)query=query.eq('recorded_purchases.packaging_id',packaging);
      const result=await query.order('created_at',{ascending:false}).order('id').range((page-1)*limit,page*limit-1);
      if(result.error||!result.data||result.count===null)return response({status:'unavailable'},503);
      return response({source:'accepted_receipts',received_lots:result.data,pagination:{page,limit,total:result.count}},200);
    }
    if(resource==='purchases'){
      const result=await auth.client.from('recorded_purchases').select(purchaseFields).order('created_at',{ascending:false}).order('id').limit(100);
      return result.error?response({status:'unavailable'},503):response({actor_id:auth.user.id,purchases:result.data},200);
    }
    if(resource==='receipts'||resource==='receipt-summary'){
      const id=new URL(request.url).searchParams.get('purchase');
      if(!id||!uuid.test(id))return response({status:'invalid'},400);
      if(resource==='receipts'){
        const result=await auth.client.from('purchase_receipts').select(receiptFields).eq('purchase_id',id).order('receipt_seq',{ascending:false}).limit(100);
        return result.error?response({status:'unavailable'},503):response({actor_id:auth.user.id,receipts:result.data},200);
      }
      const result=await auth.client.from('purchase_receipt_summary').select('*').eq('purchase_id',id).maybeSingle();
      return result.error?response({status:'unavailable'},503):result.data?response({summary:result.data},200):response({status:'not_found'},404);
    }
    if(resource==='requests'){
      if(process.env.MASSASSI_CONFIRMATIONS_ENABLED!=='1')return response({status:'unavailable'},503);
      const result=await auth.client.from('order_requests').select('id,customer_id,estimated_subtotal_xof,created_at').order('created_at',{ascending:false}).order('id').limit(100);
      if(result.error||!result.data)return response({status:'unavailable'},503);
      const ids=result.data.map(row=>row.id);
      const offers=ids.length?await auth.client.from('order_offers').select('id,order_request_id,expires_at').in('order_request_id',ids):{data:[],error:null};
      const orders=ids.length?await auth.client.from('confirmed_orders').select('id,order_request_id').in('order_request_id',ids):{data:[],error:null};
      if(offers.error||orders.error||!offers.data||!orders.data)return response({status:'unavailable'},503);
      const rows=result.data.map(row=>{
        const offer=offers.data.find(item=>item.order_request_id===row.id);
        const order=orders.data.find(item=>item.order_request_id===row.id);
        return {...row,commercial_status:order?'Confirmée':offer?(Date.parse(offer.expires_at)<=Date.now()?'Offre expirée':'Offre proposée'):'Demande reçue'};
      });
      return response({actor_id:auth.user.id,requests:rows},200);
    }
    if(resource==='suppliers'){
      const result=await auth.client.from('suppliers').select(supplierFields).order('code').limit(100);
      return result.error?response({status:'unavailable'},503):response({actor_id:auth.user.id,suppliers:result.data},200);
    }
    if(resource==='intentions'){
      const result=await auth.client.from('purchase_intentions').select(intentionFields).order('created_at',{ascending:false}).order('id').limit(100);
      if(result.error||!result.data)return response({status:'unavailable'},503);
      const suppliers=await auth.client.from('suppliers').select('id,code,business_name').eq('active',true).order('code').limit(100);
      const packagings=await auth.client.from('catalog_packagings').select('id,label,code,unit_code,quantity,catalog_products!inner(name)').eq('published',true).neq('availability','indisponible').order('label').order('id').limit(100);
      if(suppliers.error||!suppliers.data||packagings.error||!packagings.data)return response({status:'unavailable'},503);
      const ids=result.data.map(row=>row.id);
      const purchases=ids.length?await auth.client.from('recorded_purchases').select('id,intention_id').in('intention_id',ids):{data:[],error:null};
      if(purchases.error||!purchases.data)return response({status:'unavailable'},503);
      const purchaseByIntention=new Map(purchases.data.map(row=>[row.intention_id,row.id]));
      return response({actor_id:auth.user.id,intentions:result.data.map(row=>({...row,recorded_purchase_id:purchaseByIntention.get(row.id)??null})),supplier_options:suppliers.data,packaging_options:packagings.data},200);
    }
    return response({status:'invalid'},400);
  }catch{return response({status:'unavailable'},503);}
}
export async function POST(request:Request){
  const config=cfg();if(!config)return response({status:'unavailable'},503);
  if(request.headers.get('origin')!==config.origin)return response({status:'forbidden'},403);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return response({status:'invalid'},415);
  try{
    const auth=await authorize(config);if('error' in auth)return auth.error;
    const expectedActor=request.headers.get('X-Massassi-Actor');
    if(expectedActor!==null&&expectedActor!==auth.user.id)return response({status:'actor_changed'},403);
    const raw=await request.text();if(raw.length>8192)return response({status:'invalid'},413);
    let body;try{body=JSON.parse(raw);}catch{return response({status:'invalid'},400);}
    if(!body||typeof body!=='object')return response({status:'invalid'},400);
    if(body.resource==='stock-loss'||body.resource==='stock-event'){
      const loss=body.resource==='stock-loss';
      if(Object.keys(body).length!==(loss?5:7)||![body.receipt_id,body.request_key].every(x=>typeof x==='string'&&uuid.test(x))||
        !Number.isSafeInteger(body.quantity)||body.quantity<1||body.quantity>999999||
        typeof body.reason!=='string'||!body.reason.trim()||body.reason.trim().length>300||
        (!loss&&(typeof body.order_id!=='string'||!uuid.test(body.order_id)||!['reserve','release','dispatch'].includes(body.action))))return response({status:'invalid'},400);
      const payload={receipt_id:body.receipt_id,order_id:loss?null:body.order_id,action:loss?'loss':body.action,quantity:body.quantity,reason:body.reason.trim(),request_key:body.request_key};
      const key=loss?'loss':'event';
      // A pre-migration key must never create a second loss or a different event.
      const historical=await auth.client.from('stock_losses').select(lossFields).eq('created_by',auth.user.id).eq('request_key',body.request_key).maybeSingle();
      if(historical.error)return response({status:'unavailable'},503);
      if(historical.data){
        const old=historical.data;
        return loss&&old.receipt_id===payload.receipt_id&&old.quantity===payload.quantity&&old.reason===payload.reason
          ?response({loss:old,replayed:true},200):response({status:'idempotency_conflict'},409);
      }
      const existing=()=>auth.client.from('stock_events').select(eventFields).eq('created_by',auth.user.id).eq('request_key',body.request_key).maybeSingle();
      const replay=(row:Record<string,unknown>)=>Object.entries(payload).every(([k,v])=>row[k]===v)?response({[key]:row,replayed:true},200):response({status:'idempotency_conflict'},409);
      const previous=await existing();if(previous.error)return response({status:'unavailable'},503);if(previous.data)return replay(previous.data);
      const result=await auth.client.from('stock_events').insert(payload).select(eventFields).single();
      if(!result.error&&result.data)return response({[key]:result.data,replayed:false},201);
      const raced=await existing();if(!raced.error&&raced.data)return replay(raced.data);
      if(result.error?.code==='42501')return response({status:'forbidden'},403);
      if(['22023','23505','23503','23514'].includes(result.error?.code??''))return response({status:'stock_conflict'},409);
      return response({status:'unavailable'},503);
    }
    if(body.resource==='purchase'||body.resource==='receipt'){
      const purchase=body.resource==='purchase';
      const positive=(n:unknown,max:number)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=1&&n<=max;
      const nonnegative=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=999999;
      if(typeof body.request_key!=='string'||!uuid.test(body.request_key))return response({status:'invalid'},400);
      let payload:Record<string,string|number|null>;
      if(purchase){
        if(Object.keys(body).length!==5||typeof body.intention_id!=='string'||!uuid.test(body.intention_id)||
          !positive(body.unit_cost_xof,1000000000)||typeof body.external_reference!=='string'||
          !body.external_reference.trim()||body.external_reference.trim().length>120)return response({status:'invalid'},400);
        payload={intention_id:body.intention_id,unit_cost_xof:body.unit_cost_xof,external_reference:body.external_reference.trim(),request_key:body.request_key};
      }else{
        if(Object.keys(body).length!==6||typeof body.purchase_id!=='string'||!uuid.test(body.purchase_id)||
          !nonnegative(body.accepted_quantity)||!nonnegative(body.rejected_quantity)||body.accepted_quantity+body.rejected_quantity<1||
          !(body.rejected_quantity===0?body.rejection_reason===null:typeof body.rejection_reason==='string'&&body.rejection_reason.trim().length>=1&&body.rejection_reason.trim().length<=300))return response({status:'invalid'},400);
        payload={purchase_id:body.purchase_id,accepted_quantity:body.accepted_quantity,rejected_quantity:body.rejected_quantity,rejection_reason:body.rejection_reason?.trim()??null,request_key:body.request_key};
      }
      const key=purchase?'purchase':'receipt';
      // Keep literal select strings separate for PostgREST's compile-time parser.
      const existing=()=>purchase
        ? auth.client.from('recorded_purchases').select(purchaseFields).eq('created_by',auth.user.id).eq('request_key',body.request_key).maybeSingle()
        : auth.client.from('purchase_receipts').select(receiptFields).eq('created_by',auth.user.id).eq('request_key',body.request_key).maybeSingle();
      const replay=(row:Record<string,unknown>)=>Object.entries(payload).every(([k,v])=>row[k]===v)?response({[key]:row,replayed:true},200):response({status:'idempotency_conflict'},409);
      const previous=await existing();if(previous.error)return response({status:'unavailable'},503);if(previous.data)return replay(previous.data);
      const result=await (purchase
        ? auth.client.from('recorded_purchases').insert(payload).select(purchaseFields).single()
        : auth.client.from('purchase_receipts').insert(payload).select(receiptFields).single());
      if(!result.error&&result.data)return response({[key]:result.data,replayed:false},201);
      const raced=await existing();if(!raced.error&&raced.data)return replay(raced.data);
      if(result.error?.code==='42501')return response({status:'forbidden'},403);
      if(['22023','23505','23503','23514'].includes(result.error?.code??''))return response({status:'purchase_or_receipt_conflict'},409);
      return response({status:'unavailable'},503);
    }
    if(body.resource==='supplier'){
      if(Object.keys(body).length!==3||typeof body.code!=='string'||!/^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(body.code)||
         typeof body.business_name!=='string'||!body.business_name.trim()||body.business_name.trim().length>160)return response({status:'invalid'},400);
      const result=await auth.client.from('suppliers').insert({code:body.code,business_name:body.business_name.trim()}).select(supplierFields).single();
      if(result.error?.code==='23505')return response({status:'duplicate_code'},409);
      if(result.error?.code==='42501')return response({status:'forbidden'},403);
      return result.error?response({status:'unavailable'},503):response({supplier:result.data},201);
    }
    if(body.resource==='intention'){
      if(Object.keys(body).length!==6||![body.supplier_id,body.packaging_id,body.request_key].every(x=>typeof x==='string'&&uuid.test(x))||
         !Number.isSafeInteger(body.quantity)||body.quantity<1||body.quantity>999999||
         !(body.proposed_unit_cost_xof===null||(Number.isSafeInteger(body.proposed_unit_cost_xof)&&body.proposed_unit_cost_xof>=1&&body.proposed_unit_cost_xof<=1000000000)))return response({status:'invalid'},400);
      const payload={supplier_id:body.supplier_id,packaging_id:body.packaging_id,quantity:body.quantity,proposed_unit_cost_xof:body.proposed_unit_cost_xof,request_key:body.request_key};
      const existing=()=>auth.client.from('purchase_intentions').select(intentionFields).eq('created_by',auth.user.id).eq('request_key',body.request_key).maybeSingle();
      const replay=(row:Record<string,unknown>)=>Object.entries(payload).every(([k,v])=>row[k]===v)?response({intention:row,replayed:true},200):response({status:'idempotency_conflict'},409);
      const previous=await existing();if(previous.error)return response({status:'unavailable'},503);if(previous.data)return replay(previous.data);
      const result=await auth.client.from('purchase_intentions').insert(payload).select(intentionFields).single();
      if(!result.error&&result.data)return response({intention:result.data,replayed:false},201);
      const raced=await existing();if(!raced.error&&raced.data)return replay(raced.data);
      if(result.error?.code==='42501')return response({status:'forbidden'},403);
      if(result.error?.code==='23503')return response({status:'invalid_reference'},409);
      return response({status:'unavailable'},503);
    }
    return response({status:'invalid'},400);
  }catch{return response({status:'unavailable'},503);}
}
