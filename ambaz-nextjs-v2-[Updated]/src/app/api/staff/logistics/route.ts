import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { localServerClient, privateResponse as response } from '@/lib/auth/local-server';

export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const isId=(v:unknown):v is string=>typeof v==='string'&&uuid.test(v);
const label=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>=1&&v.trim().length<=120;
const stamp=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
type ExpectedAssignment={order_id:string;revision:number};
function expectedAssignments(v:unknown):ExpectedAssignment[]|null{
 if(!Array.isArray(v)||v.length<1||v.length>100)return null;
 const result:ExpectedAssignment[]=[];
 for(const row of v){if(!row||typeof row!=='object'||Object.keys(row).length!==2||!isId(row.order_id)||!Number.isSafeInteger(row.revision)||row.revision<0||row.revision>2147483647)return null;result.push({order_id:row.order_id,revision:row.revision});}
 result.sort((a,b)=>a.order_id<b.order_id?-1:a.order_id>b.order_id?1:0);
 return new Set(result.map(row=>row.order_id)).size===result.length?result:null;
}
const resources={
 zone:{table:'delivery_zones',fields:'id,code,label,request_key,created_at',list:'zones'},
 run:{table:'delivery_runs',fields:'id,zone_id,label,starts_at,ends_at,status,request_key,created_at',list:'runs'},
 assignment:{table:'delivery_assignments',fields:'id,run_id,order_id,request_key,created_at',list:'assignments'},
 'delivery-event':{table:'delivery_events',fields:'id,run_id,order_id,packaging_id,action,quantity,reason,event_seq,request_key,created_at',list:'delivery_events'},
 'delivery-close':{table:'delivery_closures',fields:'id,run_id,reason,request_key,created_at',list:'closures'},
 departure:{table:'delivery_departures',fields:'id,run_id,expected_assignments,reason,request_key,created_at',list:'departures'},
 'assignment-change':{table:'delivery_assignment_changes',fields:'id,order_id,from_run_id,to_run_id,prior_seq,event_seq,reason,request_key,created_at',list:'changes'},
} as const;
type Resource=keyof typeof resources;
function validResource(v:unknown):v is Resource{return typeof v==='string'&&Object.prototype.hasOwnProperty.call(resources,v);}
function config(){return process.env.MASSASSI_LOGISTICS_ENABLED==='1'?getLocalAuthConfig():null;}
async function auth(cfg:NonNullable<ReturnType<typeof config>>){
 const client=await localServerClient(cfg);
 const session=await client.auth.getUser();
 const user=session.data.user;
 if(session.error||!user||user.is_anonymous)return {error:response({status:'unauthenticated'},401)} as const;
 const role=await client.from('staff_access').select('role').eq('role','operations').maybeSingle();
 if(role.error)return {error:response({status:'unavailable'},503)} as const;
 if(!role.data)return {error:response({status:'forbidden'},403)} as const;
 return {client,user} as const;
}
export async function GET(request:Request){
 const cfg=config();if(!cfg)return response({status:'unavailable'},503);
 try{
  const a=await auth(cfg);if('error'in a)return a.error;
  const params=new URL(request.url).searchParams;
  const resource=params.get('resource');
  if(resource==='delivery-summary'){
   const run=params.get('run');if(!isId(run))return response({status:'invalid'},400);
   const selected=await a.client.from('delivery_run_state').select('id,label,status').eq('id',run).maybeSingle();
   if(selected.error)return response({status:'unavailable'},503);
   if(!selected.data||selected.data.status==='brouillon')return response({status:'not_found'},404);
   const departure=await a.client.from('delivery_departures').select('expected_assignments').eq('run_id',run).maybeSingle();
   if(departure.error||!departure.data)return response({status:'unavailable'},503);
   const expected=expectedAssignments(departure.data.expected_assignments);
   if(!expected)return response({status:'unavailable'},503);
   const summary:{id:string;order_id:string;line_count:number;delivered_lines:number;incident_count:number;delivery_status:string}[]=[];
   for(let offset=0;offset<expected.length;offset+=10){
    const batch=expected.slice(offset,offset+10).map(row=>row.order_id);
    const lines=await a.client.from('delivery_progress_lines').select('order_id,packaging_id,dispatched_quantity,delivered_quantity,remaining_quantity,incident_count').eq('run_id',run).in('order_id',batch).order('order_id').order('packaging_id').limit(501);
    if(lines.error||!lines.data||lines.data.length>500)return response({status:'unavailable'},503);
    for(const id of batch){
     const items=lines.data.filter(row=>row.order_id===id);
     if(!items.length||items.length>50||items.some(row=>![row.dispatched_quantity,row.delivered_quantity,row.remaining_quantity,row.incident_count].every(n=>Number.isSafeInteger(n)&&n>=0)||row.dispatched_quantity<1||row.dispatched_quantity-row.delivered_quantity!==row.remaining_quantity))return response({status:'unavailable'},503);
     const complete=items.filter(row=>row.remaining_quantity===0).length;
     summary.push({id,order_id:id,line_count:items.length,delivered_lines:complete,incident_count:items.reduce((n,row)=>n+row.incident_count,0),delivery_status:complete===items.length?'Livrée':items.some(row=>row.delivered_quantity>0)?'Partielle':'À livrer'});
    }
   }
   return response({actor_id:a.user.id,run:selected.data,delivery_summary:summary,indicative:true},200);
  }
  if(resource==='delivery-progress'){
   const run=params.get('run'),order=params.get('order');if(!isId(run)||!isId(order))return response({status:'invalid'},400);
   const selected=await a.client.from('delivery_run_state').select('id,label,status').eq('id',run).maybeSingle();
   if(selected.error)return response({status:'unavailable'},503);
   if(!selected.data||selected.data.status==='brouillon')return response({status:'not_found'},404);
   const lines=await a.client.from('delivery_progress_lines').select('order_id,packaging_id,product_name,packaging_label,unit_code,pack_quantity,dispatched_quantity,delivered_quantity,remaining_quantity,incident_count').eq('run_id',run).eq('order_id',order).order('packaging_id').limit(51);
   if(lines.error||!lines.data||lines.data.length>50)return response({status:'unavailable'},503);
   if(!lines.data.length)return response({status:'not_found'},404);
   const events=await a.client.from('delivery_events').select('id,packaging_id,action,quantity,reason,event_seq,created_at').eq('run_id',run).eq('order_id',order).order('created_at',{ascending:false}).order('id').limit(100);
   if(events.error||!events.data)return response({status:'unavailable'},503);
   return response({actor_id:a.user.id,run:selected.data,delivery_progress:lines.data,delivery_events:events.data},200);
  }
  if(resource==='departure'){
   const run=params.get('run');if(!isId(run))return response({status:'invalid'},400);
   const result=await a.client.from('delivery_departures').select('id,run_id,manifest,expected_assignments,reason,created_at').eq('run_id',run).maybeSingle();
   if(result.error)return response({status:'unavailable'},503);
   if(!result.data)return response({status:'not_found'},404);
   return response({actor_id:a.user.id,departure:result.data},200);
  }
  if(resource==='assignment-history'){
   const order=params.get('order');if(!isId(order))return response({status:'invalid'},400);
   const initial=await a.client.from('delivery_assignments').select('id,run_id,order_id,created_at').eq('order_id',order).maybeSingle();
   if(initial.error)return response({status:'unavailable'},503);
   if(!initial.data)return response({status:'not_found'},404);
   const events=await a.client.from('delivery_assignment_changes').select('id,from_run_id,to_run_id,event_seq,reason,created_at').eq('order_id',order).order('event_seq',{ascending:false}).limit(100);
   if(events.error||!events.data)return response({status:'unavailable'},503);
   return response({actor_id:a.user.id,initial:initial.data,changes:events.data},200);
  }
  if(resource==='readiness'){
   const run=params.get('run');if(!isId(run))return response({status:'invalid'},400);
   const selected=await a.client.from('delivery_run_state').select('id,label,status').eq('id',run).maybeSingle();
   if(selected.error)return response({status:'unavailable'},503);
   if(!selected.data)return response({status:'not_found'},404);
   const assigned=await a.client.from('delivery_assignment_state').select('order_id,revision').eq('run_id',run).order('order_id').limit(101);
   if(assigned.error||!assigned.data)return response({status:'unavailable'},503);
   if(assigned.data.length>100)return response({status:'readiness_limit'},409);
   const ids=assigned.data.map(row=>row.order_id);
   const summaries:{id:string;order_id:string;line_count:number;covered_lines:number;dispatched_lines:number;preparation_status:string}[]=[];
   // Keep each bounded query below the Data API 1000-row limit. No totals mix pack units.
   for(let offset=0;offset<ids.length;offset+=10){
    const batch=ids.slice(offset,offset+10);
    const lines=await a.client.from('delivery_preparation_lines').select('order_id,packaging_id,ordered_quantity,reserved_quantity,dispatched_quantity,remaining_to_dispatch,remaining_to_reserve').eq('run_id',run).in('order_id',batch).order('order_id').order('packaging_id').limit(501);
    if(lines.error||!lines.data||lines.data.length>500)return response({status:'unavailable'},503);
    for(const id of batch){
     const items=lines.data.filter(row=>row.order_id===id);
     if(!items.length||items.length>50||items.some(row=>![row.ordered_quantity,row.reserved_quantity,row.dispatched_quantity,row.remaining_to_dispatch,row.remaining_to_reserve].every(n=>Number.isSafeInteger(n)&&n>=0)||row.ordered_quantity<1||row.ordered_quantity-row.dispatched_quantity!==row.remaining_to_dispatch||row.remaining_to_dispatch-row.reserved_quantity!==row.remaining_to_reserve))return response({status:'unavailable'},503);
     const covered=items.filter(row=>row.remaining_to_reserve===0).length;
     const dispatched=items.filter(row=>row.remaining_to_dispatch===0).length;
     summaries.push({id,order_id:id,line_count:items.length,covered_lines:covered,dispatched_lines:dispatched,preparation_status:dispatched===items.length?'Sortie complète':covered===items.length?'Couverture complète':'À préparer'});
    }
   }
   return response({actor_id:a.user.id,run:selected.data,readiness:summaries,expected_assignments:assigned.data,indicative:true},200);
  }
  if(resource==='preparation'){
   const run=params.get('run'),order=params.get('order');
   if(!isId(run)||!isId(order))return response({status:'invalid'},400);
   const assigned=await a.client.from('delivery_assignment_state').select('id').eq('run_id',run).eq('order_id',order).maybeSingle();
   if(assigned.error)return response({status:'unavailable'},503);
   if(!assigned.data)return response({status:'not_found'},404);
   const result=await a.client.from('delivery_preparation_lines').select('run_id,order_id,packaging_id,product_name,packaging_label,unit_code,pack_quantity,ordered_quantity,reserved_quantity,dispatched_quantity,remaining_to_dispatch,remaining_to_reserve').eq('run_id',run).eq('order_id',order).order('packaging_id').limit(51);
   if(result.error||!result.data||result.data.length<1||result.data.length>50)return response({status:'unavailable'},503);
   return response({actor_id:a.user.id,preparation:result.data},200);
  }
  if(!validResource(resource)||resource==='assignment-change'||resource==='delivery-event'||resource==='delivery-close')return response({status:'invalid'},400);
  const spec=resources[resource];
  let query=resource==='assignment'?a.client.from('delivery_assignment_state').select(spec.fields+',revision'):resource==='run'?a.client.from('delivery_run_state').select(spec.fields+',departed_at,closed_at'):a.client.from(spec.table).select(spec.fields);
  if(resource==='assignment'){
   const run=params.get('run');if(!isId(run))return response({status:'invalid'},400);
   query=query.eq('run_id',run);
  }
  const result=await query.order('created_at',{ascending:false}).order('id').limit(100);
  if(result.error||!result.data)return response({status:'unavailable'},503);
  const extra:Record<string,unknown>={};
  if(resource==='run'){
   const zones=await a.client.from('delivery_zones').select('id,code,label').order('code').limit(100);
   if(zones.error||!zones.data)return response({status:'unavailable'},503);
   extra.zone_options=zones.data;
  }
  if(resource==='assignment'){
   const run=await a.client.from('delivery_run_state').select('id,label,status').eq('id',params.get('run')).maybeSingle();
   if(run.error)return response({status:'unavailable'},503);
   if(!run.data)return response({status:'not_found'},404);
   const confirmed=await a.client.from('confirmed_orders').select('id,accepted_at').order('accepted_at',{ascending:false}).order('id').limit(100);
   if(confirmed.error||!confirmed.data)return response({status:'unavailable'},503);
   const ids=confirmed.data.map(row=>row.id);
   const used=ids.length?await a.client.from('delivery_assignment_state').select('order_id,run_id,revision').in('order_id',ids):{data:[],error:null};
   if(used.error||!used.data)return response({status:'unavailable'},503);
   const byOrder=new Map(used.data.map(row=>[row.order_id,row]));
   extra.order_options=run.data.status!=='brouillon'?[]:confirmed.data.filter(row=>!byOrder.get(row.id)?.run_id).map(row=>({...row,revision:byOrder.get(row.id)?.revision??null}));
   const targets=await a.client.from('delivery_run_state').select('id,label,status').eq('status','brouillon').neq('id',run.data.id).order('starts_at').order('id').limit(100);
   if(targets.error||!targets.data)return response({status:'unavailable'},503);
   extra.run_options=run.data.status!=='brouillon'?[]:targets.data;
   extra.run=run.data;
  }
  return response({actor_id:a.user.id,[spec.list]:result.data,...extra},200);
 }catch{return response({status:'unavailable'},503);}
}
export async function POST(request:Request){
 const cfg=config();if(!cfg)return response({status:'unavailable'},503);
 if(request.headers.get('origin')!==cfg.origin)return response({status:'forbidden'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return response({status:'invalid'},415);
 try{
  const a=await auth(cfg);if('error'in a)return a.error;
  const actor=request.headers.get('X-Massassi-Actor');
  if(actor!==null&&actor!==a.user.id)return response({status:'actor_changed'},403);
  const raw=await request.text();if(raw.length>8192)return response({status:'invalid'},413);
  let body;try{body=JSON.parse(raw);}catch{return response({status:'invalid'},400);}
  if(!body||typeof body!=='object'||!validResource(body.resource)||!isId(body.request_key))return response({status:'invalid'},400);
  const resource=body.resource as Resource,spec=resources[resource];
  let payload:Record<string,string|number|null|ExpectedAssignment[]>;
  if(resource==='zone'){
   if(Object.keys(body).length!==4||typeof body.code!=='string'||! /^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(body.code)||!label(body.label))return response({status:'invalid'},400);
   payload={code:body.code,label:body.label.trim(),request_key:body.request_key};
  }else if(resource==='run'){
   if(Object.keys(body).length!==6||!isId(body.zone_id)||!label(body.label)||!stamp(body.starts_at)||!stamp(body.ends_at)||Date.parse(body.starts_at)>=Date.parse(body.ends_at))return response({status:'invalid'},400);
   payload={zone_id:body.zone_id,label:body.label.trim(),starts_at:body.starts_at,ends_at:body.ends_at,request_key:body.request_key};
  }else if(resource==='delivery-event'){
   if(Object.keys(body).length!==8||!isId(body.run_id)||!isId(body.order_id)||!isId(body.packaging_id)||!['delivered','incident'].includes(body.action)||!Number.isSafeInteger(body.quantity)||(body.action==='delivered'?(body.quantity<1||body.quantity>999999):body.quantity!==0)||typeof body.reason!=='string'||!body.reason.trim()||body.reason.trim().length>300)return response({status:'invalid'},400);
   payload={run_id:body.run_id,order_id:body.order_id,packaging_id:body.packaging_id,action:body.action,quantity:body.quantity,reason:body.reason.trim(),request_key:body.request_key};
  }else if(resource==='delivery-close'){
   if(Object.keys(body).length!==4||!isId(body.run_id)||typeof body.reason!=='string'||!body.reason.trim()||body.reason.trim().length>300)return response({status:'invalid'},400);
   payload={run_id:body.run_id,reason:body.reason.trim(),request_key:body.request_key};
  }else if(resource==='departure'){
   const expected=expectedAssignments(body.expected_assignments);
   if(Object.keys(body).length!==5||!isId(body.run_id)||!expected||typeof body.reason!=='string'||!body.reason.trim()||body.reason.trim().length>300)return response({status:'invalid'},400);
   payload={run_id:body.run_id,expected_assignments:expected,reason:body.reason.trim(),request_key:body.request_key};
  }else if(resource==='assignment-change'){
   if(Object.keys(body).length!==7||!isId(body.order_id)||!(body.from_run_id===null||isId(body.from_run_id))||!(body.to_run_id===null||isId(body.to_run_id))||body.from_run_id===body.to_run_id||!Number.isSafeInteger(body.prior_seq)||body.prior_seq<0||body.prior_seq>2147483646||typeof body.reason!=='string'||!body.reason.trim()||body.reason.trim().length>300)return response({status:'invalid'},400);
   payload={order_id:body.order_id,from_run_id:body.from_run_id,to_run_id:body.to_run_id,prior_seq:body.prior_seq,reason:body.reason.trim(),request_key:body.request_key};
  }else{
   if(Object.keys(body).length!==4||!isId(body.run_id)||!isId(body.order_id))return response({status:'invalid'},400);
   payload={run_id:body.run_id,order_id:body.order_id,request_key:body.request_key};
  }
  const existing=()=>a.client.from(spec.table).select(spec.fields).eq('created_by',a.user.id).eq('request_key',String(payload.request_key)).maybeSingle();
  function replay(row:unknown){
   const data=row as Record<string,unknown>;
   const same=Object.entries(payload).every(([key,val])=>key==='starts_at'||key==='ends_at'?typeof data[key]==='string'&&Date.parse(data[key] as string)===Date.parse(String(val)):key==='expected_assignments'?JSON.stringify(expectedAssignments(data[key]))===JSON.stringify(val):data[key]===val);
   return same?response({[resource]:row,replayed:true},200):response({status:'idempotency_conflict'},409);
  }
  const before=await existing();if(before.error)return response({status:'unavailable'},503);if(before.data)return replay(before.data);
  const inserted=await a.client.from(spec.table).insert(payload).select(spec.fields).single();
  if(!inserted.error&&inserted.data)return response({[resource]:inserted.data,replayed:false},201);
  const raced=await existing();if(!raced.error&&raced.data)return replay(raced.data);
  if(inserted.error?.code==='42501')return response({status:'forbidden'},403);
  if(['23505','23503','23514','22023'].includes(inserted.error?.code??''))return response({status:'conflict'},409);
  return response({status:'unavailable'},503);
 }catch{return response({status:'unavailable'},503);}
}
