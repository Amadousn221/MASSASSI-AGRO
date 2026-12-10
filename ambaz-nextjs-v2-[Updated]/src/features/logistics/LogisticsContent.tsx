'use client';

import Link from 'next/link';
import { useEffect,useRef,useState,type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type Resource='zone'|'run'|'assignment'|'preparation'|'readiness'|'history'|'delivery'|'delivery-summary';
type Row=Record<string,unknown>;
type Result={key:string;actor:string;rows:Row[];zones:Row[];orders:Row[];runs:Row[];runLabel:string;runStatus:string;expected:ExpectedAssignment[];events:Row[];error:string};
type ExpectedAssignment={order_id:string;revision:number};
type WriteResource='zone'|'run'|'assignment'|'assignment-change'|'departure'|'delivery-event'|'delivery-close';
type Pending={actor:string;payload:Record<string,string|number|null|ExpectedAssignment[]>&{resource:WriteResource;request_key:string}};
const endpoint='/api/staff/logistics';
const listKey={zone:'zones',run:'runs',assignment:'assignments',preparation:'preparation',readiness:'readiness',history:'changes',delivery:'delivery_progress','delivery-summary':'delivery_summary'} as const;
function record(v:unknown):v is Row{return typeof v==='object'&&v!==null&&!Array.isArray(v);}
function rows(v:unknown):Row[]{return Array.isArray(v)&&v.every(record)?v:[];}
function value(v:unknown){return typeof v==='string'?v:typeof v==='number'&&Number.isFinite(v)?String(v):'—';}
function time(v:unknown){return typeof v==='string'&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('fr-SN',{timeZone:'Africa/Dakar'}):'—';}
const fields:Record<Resource,{key:string;label:string;date?:boolean}[]>={
 zone:[{key:'code',label:'Code'},{key:'label',label:'Zone'}],
 run:[{key:'label',label:'Tournée'},{key:'zone_id',label:'Zone'},{key:'starts_at',label:'Début (Dakar)',date:true},{key:'ends_at',label:'Fin (Dakar)',date:true},{key:'status',label:'État'}],
 assignment:[{key:'order_id',label:'Commande confirmée'},{key:'created_at',label:'Affectée le (Dakar)',date:true}],
 delivery:[{key:'product_name',label:'Produit'},{key:'packaging_label',label:'Conditionnement'},{key:'pack_quantity',label:'Contenu'},{key:'unit_code',label:'Unité'},{key:'dispatched_quantity',label:'Sorti'},{key:'delivered_quantity',label:'Livré'},{key:'remaining_quantity',label:'À livrer'},{key:'incident_count',label:'Incidents'}],
 'delivery-summary':[{key:'order_id',label:'Commande confirmée'},{key:'line_count',label:'Lignes'},{key:'delivered_lines',label:'Lignes livrées'},{key:'incident_count',label:'Incidents'},{key:'delivery_status',label:'État indicatif'}],
 history:[{key:'event_seq',label:'Séquence'},{key:'from_run_id',label:'Ancienne tournée'},{key:'to_run_id',label:'Nouvelle tournée'},{key:'reason',label:'Motif'},{key:'created_at',label:'Date (Dakar)',date:true}],
 readiness:[{key:'order_id',label:'Commande confirmée'},{key:'line_count',label:'Lignes'},{key:'covered_lines',label:'Lignes couvertes'},{key:'dispatched_lines',label:'Lignes sorties'},{key:'preparation_status',label:'État indicatif'}],
 preparation:[{key:'product_name',label:'Produit'},{key:'packaging_label',label:'Conditionnement'},{key:'pack_quantity',label:'Contenu'},{key:'unit_code',label:'Unité'},{key:'ordered_quantity',label:'Confirmé'},{key:'reserved_quantity',label:'Réservé'},{key:'dispatched_quantity',label:'Sorti'},{key:'remaining_to_reserve',label:'À réserver'},{key:'remaining_to_dispatch',label:'À sortir'}]
};
export function LogisticsContent({enabled}:{enabled:boolean}){
 const [resource,setResource]=useState<Resource>('zone');
 const [run,setRun]=useState('');
 const [order,setOrder]=useState('');
 const [revision,setRevision]=useState(0);
 const [result,setResult]=useState<Result|null>(null);
 const [editing,setEditing]=useState<string|null>(null);
 const [change,setChange]=useState<{order:string;revision:number}|null>(null);
 const [deliveryLine,setDeliveryLine]=useState<{id:string;remaining:number}|null>(null);
 const [deliveryAction,setDeliveryAction]=useState<'delivered'|'incident'>('delivered');
 const [closing,setClosing]=useState(false);
 const [departureExpected,setDepartureExpected]=useState<ExpectedAssignment[]|null>(null);
 const [pending,setPending]=useState<Pending|null>(null);
 const [busy,setBusy]=useState(false);
 const [feedback,setFeedback]=useState<{actor:string;text:string;error:boolean}|null>(null);
 const inFlight=useRef(false);
 const key=[resource,run,order,revision].join(':');
 function refresh(){setResult(null);setRevision(v=>v+1);}
 useEffect(()=>{
  function invalidate(){setResult(null);setRevision(v=>v+1);}
  window.addEventListener('focus',invalidate);window.addEventListener('pageshow',invalidate);
  document.addEventListener('visibilitychange',invalidate);
  return()=>{window.removeEventListener('focus',invalidate);window.removeEventListener('pageshow',invalidate);document.removeEventListener('visibilitychange',invalidate);};
 },[]);
 useEffect(()=>{
  if(!enabled||document.hidden)return;
  const controller=new AbortController();
  const params=new URLSearchParams({resource:resource==='history'?'assignment-history':resource==='delivery'?'delivery-progress':resource});
  if(resource==='assignment'||resource==='preparation'||resource==='readiness'||resource==='delivery'||resource==='delivery-summary')params.set('run',run);
  if(resource==='preparation'||resource==='history'||resource==='delivery')params.set('order',order);
  function failure(error:string){if(!controller.signal.aborted)setResult({key,actor:'',rows:[],zones:[],orders:[],runs:[],runLabel:'',runStatus:'',expected:[],events:[],error});}
  async function read(){
   try{
    const res=await fetch(endpoint+'?'+params.toString(),{cache:'no-store',signal:controller.signal});
    if(!res.ok){failure(res.status===401?'Connexion du personnel requise.':res.status===403?'Accès refusé.':res.status===409?'Synthèse indisponible au-delà de 100 commandes. Consultez les commandes individuellement.':'Planification indisponible.');return;}
    const data:unknown=await res.json();
    if(!record(data)||typeof data.actor_id!=='string'||!Array.isArray(data[listKey[resource]]))throw Error('invalid');
    if(!controller.signal.aborted)setResult({key,actor:data.actor_id,rows:rows(data[listKey[resource]]),zones:rows(data.zone_options),orders:rows(data.order_options),runs:rows(data.run_options),runLabel:record(data.run)?value(data.run.label):'',runStatus:record(data.run)?value(data.run.status):'',expected:rows(data.expected_assignments).filter(row=>typeof row.order_id==='string'&&typeof row.revision==='number'&&Number.isSafeInteger(row.revision)).map(row=>({order_id:String(row.order_id),revision:Number(row.revision)})),events:rows(data.delivery_events),error:''});
   }catch{failure('Planification indisponible.');}
  }
  void read();return()=>controller.abort();
 },[enabled,key,resource,run,order]);
 useEffect(()=>{
  if(!pending)return;
  function guard(e:BeforeUnloadEvent){e.preventDefault();e.returnValue='';}
  window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard);
 },[pending]);
 const current=result?.key===key?result:null;
 function navigate(next:Resource,id='',orderId=''){
  if(inFlight.current||pending)return;
  setEditing(null);setChange(null);setDepartureExpected(null);setDeliveryLine(null);setClosing(false);setFeedback(null);setResource(next);setRun(id);setOrder(orderId);refresh();
 }
 function start(){
  if(!current?.actor||pending||inFlight.current)return;
  setChange(null);setDepartureExpected(null);setDeliveryLine(null);setClosing(false);setFeedback(null);setEditing(current.actor);
 }
 async function send(op:Pending){
  if(inFlight.current||current?.actor!==op.actor)return;
  inFlight.current=true;setBusy(true);setPending(op);setFeedback(null);
  const notify=(text:string,error:boolean)=>setFeedback({actor:op.actor,text,error});
  try{
   const res=await fetch(endpoint,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json','X-Massassi-Actor':op.actor},body:JSON.stringify(op.payload)});
   const body=await res.json();
   if(res.ok&&record(body)&&record(body[op.payload.resource])&&typeof (body[op.payload.resource] as Row).id==='string'){setPending(null);setEditing(null);setChange(null);setDepartureExpected(null);setDeliveryLine(null);setClosing(false);notify(op.payload.resource==='delivery-event'?'Événement de livraison enregistré.':op.payload.resource==='delivery-close'?'Tournée clôturée.':'Planification enregistrée.',false);refresh();}
   else if([400,409,413,415].includes(res.status)){setPending(null);setEditing(null);setChange(null);setDepartureExpected(null);setDeliveryLine(null);setClosing(false);notify('Conflit ou données invalides. Vérifiez les données actualisées.',true);refresh();}
   else{notify('Résultat non confirmé. Réessayez la même opération.',true);if(res.status===401||res.status===403)refresh();}
  }catch{notify('Résultat non confirmé. Réessayez la même opération.',true);}
  finally{inFlight.current=false;setBusy(false);}
 }
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  if(resource==='preparation'||resource==='history'||!current?.actor||editing!==current.actor||pending||inFlight.current)return;
  const form=new FormData(e.currentTarget);
  const read=(name:string)=>String(form.get(name)??'').trim();
  if(resource==='delivery'){
   if(!deliveryLine||current.runStatus!=='partie'||form.get('delivery_confirm')!=='on')return;
   const reason=read('delivery_reason'),quantity=deliveryAction==='incident'?0:Number(read('delivery_quantity'));
   if(!reason||!Number.isSafeInteger(quantity)||(deliveryAction==='delivered'&&(quantity<1||quantity>deliveryLine.remaining))){setFeedback({actor:current.actor,text:'Quantité ou motif invalide.',error:true});return;}
   void send({actor:current.actor,payload:{resource:'delivery-event',run_id:run,order_id:order,packaging_id:deliveryLine.id,action:deliveryAction,quantity,reason,request_key:crypto.randomUUID()}});return;
  }
  if(resource==='delivery-summary'){
   const reason=read('closure_reason');if(!closing||!reason||form.get('closure_confirm')!=='on'||current.runStatus!=='partie')return;
   void send({actor:current.actor,payload:{resource:'delivery-close',run_id:run,reason,request_key:crypto.randomUUID()}});return;
  }
  if(resource==='readiness'){
   const reason=read('departure_reason');if(!departureExpected||!reason||form.get('departure_confirm')!=='on'||current.runStatus!=='brouillon')return;
   void send({actor:current.actor,payload:{resource:'departure',run_id:run,expected_assignments:departureExpected,reason,request_key:crypto.randomUUID()}});return;
  }
  if(resource==='assignment'&&current.runStatus!=='brouillon')return;
  let payload:Pending['payload']={resource,request_key:crypto.randomUUID()};
  if(resource==='assignment'&&change){
   const target=read('target'),reason=read('reason');if(!target||!reason)return;
   payload={resource:'assignment-change',order_id:change.order,from_run_id:run,to_run_id:target==='withdraw'?null:target,prior_seq:change.revision,reason,request_key:crypto.randomUUID()};
   void send({actor:current.actor,payload});return;
  }
  if(resource==='zone')payload={...payload,code:read('code').toUpperCase(),label:read('label')};
  else if(resource==='run'){
   const start=Date.parse(read('start')+'Z'),end=Date.parse(read('end')+'Z');
   if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end){setFeedback({actor:current.actor,text:'Le début doit précéder la fin.',error:true});return;}
   payload={...payload,zone_id:read('zone'),label:read('label'),starts_at:new Date(start).toISOString(),ends_at:new Date(end).toISOString()};
  }else{
   const selected=current.orders.find(row=>row.id===read('order'));
   if(!selected)return;
   if(typeof selected.revision==='number'){
    const reason=read('reason');if(!reason){setFeedback({actor:current.actor,text:'Le motif de réaffectation est requis.',error:true});return;}
    payload={resource:'assignment-change',order_id:read('order'),from_run_id:null,to_run_id:run,prior_seq:selected.revision,reason,request_key:crypto.randomUUID()};
   }else payload={...payload,run_id:run,order_id:read('order')};
  }
  void send({actor:current.actor,payload});
 }
 const title=resource==='zone'?'Zones de livraison':resource==='run'?'Tournées':resource==='preparation'?'Préparation de la commande':resource==='readiness'?'Synthèse de préparation':resource==='history'?'Historique des affectations':resource==='delivery'?'Suivi de la livraison':resource==='delivery-summary'?'Synthèse des livraisons':'Commandes affectées';
 const action=change?'Modifier l’affectation':resource==='zone'?'Créer une zone':resource==='run'?'Créer une tournée':'Affecter une commande';
 const zoneOptions=[{value:'',label:'Sélectionner une zone'},...(current?.zones??[]).map(row=>({value:value(row.id),label:value(row.code)+' — '+value(row.label)}))];
 const orderOptions=[{value:'',label:'Sélectionner une commande'},...(current?.orders??[]).map(row=>({value:value(row.id),label:value(row.id)}))];
 return <section className="container-main min-w-0 py-[4rem]">
  <div className="flex flex-wrap justify-between items-center gap-[1rem] mb-[2rem]"><div><p>MASSASSI-AGRO / Espace interne</p><h1 className="text-[2.8rem] font-semibold text-heading">Planification logistique</h1><p>Planification, départ et livraison internes, sans mouvement de stock automatique.</p></div><Link href="/staff/operations" className="underline">Retour aux opérations</Link></div>
  {!enabled?<p role="status">Planification indisponible : recette locale non activée.</p>:<>
   <nav className="flex flex-wrap gap-[0.8rem] mb-[2rem]" aria-label="Rubriques logistiques">
    <Button type="button" variant={resource==='zone'?'dark':'outline'} disabled={busy||Boolean(pending)} onClick={()=>navigate('zone')}>Zones</Button>
    <Button type="button" variant={resource!=='zone'?'dark':'outline'} disabled={busy||Boolean(pending)} onClick={()=>navigate('run')}>Tournées</Button>
   </nav>
   <div className="flex flex-wrap gap-[1rem] items-center justify-between mb-[1.5rem]"><h2 className="text-[2rem] text-heading font-semibold">{title}</h2><div className="flex flex-wrap gap-[0.8rem]">{resource==='assignment'&&<Button type="button" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('run')}>Retour aux tournées</Button>}{(resource==='preparation'||resource==='readiness'||resource==='history'||resource==='delivery-summary')&&<Button type="button" variant="outline" onClick={()=>navigate('assignment',run)}>Retour aux commandes</Button>}{resource==='delivery'&&<Button type="button" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('delivery-summary',run)}>Retour aux livraisons</Button>}{resource==='assignment'&&current?.actor&&current.runStatus!=='brouillon'&&<Button type="button" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('delivery-summary',run)}>Synthèse des livraisons</Button>}{resource==='assignment'&&current?.actor&&<Button type="button" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('readiness',run)}>Synthèse de préparation</Button>}{resource!=='preparation'&&resource!=='readiness'&&resource!=='history'&&resource!=='delivery'&&resource!=='delivery-summary'&&current?.actor&&(resource!=='assignment'||current.runStatus==='brouillon')&&<Button type="button" variant="dark" disabled={busy||Boolean(pending)} onClick={start}>{action}</Button>}<Button type="button" variant="outline" onClick={refresh}>Actualiser</Button></div></div>
   {!current?<p role="status">Chargement…</p>:current.error?<p role="alert">{current.error} <Link href="/login?espace=personnel" className="underline">Connexion</Link></p>:<>
    {resource==='delivery-summary'&&<>
     <p className="break-all mb-[1rem]">Tournée : {current.runLabel} — {run}</p>
     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1rem] mb-[2rem]">{[{label:'Commandes',count:current.rows.length},{label:'À livrer',count:current.rows.filter(row=>row.delivery_status==='À livrer').length},{label:'Partielles',count:current.rows.filter(row=>row.delivery_status==='Partielle').length},{label:'Livrées',count:current.rows.filter(row=>row.delivery_status==='Livrée').length}].map(item=><div key={item.label} className="border border-border rounded-[var(--radius-md)] p-[1.5rem]"><p>{item.label}</p><p className="text-[2.4rem] font-semibold text-heading">{item.count}</p></div>)}</div>
     <p className="mb-[1rem]">État indicatif. La clôture est autorisée en base uniquement si toutes les lignes du manifeste sont livrées.</p>
     {current.runStatus==='cloturee'?<p role="status">Tournée clôturée : journal en lecture seule.</p>:current.runStatus==='partie'&&current.rows.length>0&&current.rows.every(row=>row.delivery_status==='Livrée')&&!closing&&<Button type="button" variant="dark" disabled={busy||Boolean(pending)} onClick={()=>{setClosing(true);setEditing(current.actor);setFeedback(null);}}>Clôturer la tournée</Button>}
     {closing&&editing===current.actor&&<form onSubmit={submit} className="max-w-[60rem] border border-border rounded-[var(--radius-md)] p-[2rem] my-[2rem]">
      <fieldset disabled={busy||Boolean(pending)||current.runStatus!=='partie'} className="flex flex-col gap-[1rem]">
       <Input id="closure-reason" name="closure_reason" label="Motif de clôture" required maxLength={300}/>
       <label className="flex gap-[1rem]"><input type="checkbox" name="closure_confirm" required/>Je confirme la clôture de cette tournée après vérification des livraisons.</label>
       {!pending&&<Button type="submit" variant="dark">Confirmer la clôture</Button>}
      </fieldset>
      {pending?<Button type="button" variant="dark" disabled={busy} onClick={()=>void send(pending)}>Réessayer la même opération</Button>:<Button type="button" variant="outline" onClick={()=>{setClosing(false);setEditing(null);}}>Annuler la saisie</Button>}
     </form>}
    </>}
    {resource==='delivery'&&<>
     <p className="break-all mb-[1rem]">Commande : {order} — tournée {current.runStatus}</p>
     <p className="mb-[1rem]">Quantités en conditionnements. Un incident conserve le reliquat sans remise en stock automatique.</p>
     {deliveryLine&&editing===current.actor&&<form onSubmit={submit} className="max-w-[60rem] border border-border rounded-[var(--radius-md)] p-[2rem] mb-[2rem]">
      <fieldset disabled={busy||Boolean(pending)||current.runStatus!=='partie'} className="flex flex-col gap-[1rem]">
       <h3 className="font-semibold text-heading">Enregistrer un événement de livraison</h3>
       <p>Conditionnement : {deliveryLine.id} — restant à livrer : {deliveryLine.remaining}</p>
       <Select id="delivery-action" label="Type d’événement" value={deliveryAction} onChange={e=>setDeliveryAction(e.target.value==='incident'?'incident':'delivered')} options={[{value:'delivered',label:'Livraison'},{value:'incident',label:'Incident sans livraison'}]}/>
       {deliveryAction==='delivered'&&<Input id="delivery-quantity" name="delivery_quantity" label="Quantité livrée" type="number" min={1} max={deliveryLine.remaining} step={1} required/>}
       <Input id="delivery-reason" name="delivery_reason" label="Motif ou constat" maxLength={300} required/>
       <label className="flex gap-[1rem]"><input type="checkbox" name="delivery_confirm" required/>Je confirme les informations constatées sur le terrain.</label>
       {!pending&&<Button type="submit" variant="dark">Confirmer l’événement</Button>}
      </fieldset>
      {pending?<Button type="button" variant="dark" disabled={busy} onClick={()=>void send(pending)}>Réessayer la même opération</Button>:<Button type="button" variant="outline" onClick={()=>{setDeliveryLine(null);setEditing(null);}}>Annuler la saisie</Button>}
     </form>}
    </>}
    {resource==='history'&&<p className="break-all mb-[1rem]">Commande : {order}. Journal des changements (100 derniers), sans suppression des affectations d’origine.</p>}
    {resource==='readiness'&&<><p className="break-all mb-[1rem]">Tournée : {current.runLabel} — {run}</p><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1rem] mb-[2rem]">{[{label:'Commandes affectées',count:current.rows.length},{label:'À préparer',count:current.rows.filter(row=>row.preparation_status==='À préparer').length},{label:'Couverture complète, sortie restante',count:current.rows.filter(row=>row.preparation_status==='Couverture complète').length},{label:'Sortie complète',count:current.rows.filter(row=>row.preparation_status==='Sortie complète').length}].map(item=><div key={item.label} className="border border-border rounded-[var(--radius-md)] p-[1.5rem]"><p>{item.label}</p><p className="text-[2.4rem] font-semibold text-heading">{item.count}</p></div>)}</div><p className="mb-[1rem]">Indicateurs de consultation : les lignes couvertes sont réservées ou sorties intégralement. Les lignes sorties ont quitté le stock physique. Le départ est validé en base après confirmation du manifeste. Une sortie ne prouve pas une livraison.</p></>}
    {resource==='readiness'&&<>
      {current.runStatus==='partie'?<p role="status" className="mb-[1rem]">Tournée partie : affectations verrouillées.</p>:current.runStatus==='brouillon'&&current.rows.length>0&&current.expected.length===current.rows.length&&current.rows.every(row=>row.preparation_status==='Sortie complète')&&!departureExpected&&<Button type="button" variant="dark" disabled={busy||Boolean(pending)} onClick={()=>{setDepartureExpected(current.expected);setEditing(current.actor);setFeedback(null);}}>Enregistrer le départ</Button>}
      {departureExpected&&editing===current.actor&&<form onSubmit={submit} className="max-w-[60rem] border border-border rounded-[var(--radius-md)] p-[2rem] my-[2rem]">
       <fieldset disabled={busy||Boolean(pending)||current.runStatus!=='brouillon'} className="flex flex-col gap-[1rem]">
        <h3 className="font-semibold text-heading">Confirmer le départ</h3>
        <p>{departureExpected.length} commandes dans le manifeste à confirmer. Le départ fige les affectations et ne modifie pas le stock.</p>
        <ul className="break-all">{departureExpected.map(row=><li key={row.order_id}>{row.order_id} — révision {row.revision}</li>)}</ul>
        <Input id="departure-reason" name="departure_reason" label="Motif du départ" maxLength={300} required/>
        <label className="flex gap-[1rem] items-center"><input type="checkbox" name="departure_confirm" required/>Je confirme le départ physique des marchandises de ce manifeste.</label>
        {!pending&&<Button type="submit" variant="dark">Confirmer le départ</Button>}
       </fieldset>
       {pending?<Button type="button" variant="dark" disabled={busy} onClick={()=>void send(pending)}>Réessayer la même opération</Button>:<Button type="button" variant="outline" onClick={()=>{setDepartureExpected(null);setDeliveryLine(null);setClosing(false);setEditing(null);}}>Annuler la saisie</Button>}
      </form>}
    </>}
    {resource==='preparation'&&<><p className="break-all mb-[1rem]">Commande : {order}</p><p className="mb-[1rem]">Quantités en conditionnements, calculées depuis les lignes confirmées et le journal de stock. Une sortie ne prouve pas une livraison.</p></>}
    {resource==='assignment'&&<p className="break-all mb-[1rem]">Tournée : {current.runLabel} — {run} — {current.runStatus}</p>}
    {feedback?.actor===current.actor&&<p role={feedback.error?'alert':'status'} className="mb-[1rem]">{feedback.text}</p>}
    {pending&&pending.actor!==current.actor&&<p role="alert">Revenez au compte initial pour vérifier l’opération.</p>}
    {resource!=='preparation'&&resource!=='readiness'&&resource!=='history'&&resource!=='delivery'&&resource!=='delivery-summary'&&(resource!=='assignment'||current.runStatus==='brouillon'||Boolean(pending))&&editing===current.actor&&<form onSubmit={submit} className="max-w-[60rem] border border-border rounded-[var(--radius-md)] p-[2rem] mb-[2rem]">
     <fieldset disabled={busy||Boolean(pending)} className="flex flex-col gap-[1rem] min-w-0">
      <h3 className="text-[1.8rem] font-semibold text-heading">{action}</h3>
      {resource==='zone'&&<><Input id="log-code" name="code" label="Code zone" required maxLength={32}/><Input id="log-label" name="label" label="Nom de la zone" required maxLength={120}/></>}
      {resource==='run'&&<><Select id="log-zone" name="zone" label="Zone" options={zoneOptions} required/><Input id="log-label" name="label" label="Nom de la tournée" required maxLength={120}/><Input id="log-start" name="start" label="Début (heure de Dakar)" type="datetime-local" required/><Input id="log-end" name="end" label="Fin (heure de Dakar)" type="datetime-local" required/></>}
      {resource==='assignment'&&(change?<><p className="break-all">Commande : {change.order}</p><Select id="log-target" name="target" label="Nouvelle affectation" required options={[{value:'',label:'Choisir une action'},{value:'withdraw',label:'Retirer de la tournée'},...(current.runs??[]).map(row=>({value:value(row.id),label:value(row.label)+' — '+value(row.id)}))]}/><Input id="log-reason" name="reason" label="Motif du changement" required maxLength={300}/></>:<><Select id="log-order" name="order" label="Commande confirmée" options={orderOptions} required/><Input id="log-restore-reason" name="reason" label="Motif (obligatoire si réaffectation après retrait)" maxLength={300}/><p>Les 100 dernières commandes confirmées non affectées sont proposées. Les changements sont historisés et ne modifient pas le stock.</p></>)}
      <p>Confirmez uniquement des informations vérifiées. Les données ne sont pas transmises aux clients.</p>
      {!pending&&<Button type="submit" variant="dark">Confirmer la planification</Button>}
     </fieldset>
     {pending?<Button type="button" variant="dark" disabled={busy} onClick={()=>void send(pending)}>Réessayer la même opération</Button>:<Button type="button" variant="outline" className="mt-[1rem]" onClick={()=>{setEditing(null);setChange(null);setDepartureExpected(null);setDeliveryLine(null);setClosing(false);}}>Annuler la saisie</Button>}
    </form>}
    {current.rows.length===0?<p>Aucune donnée disponible.</p>:<div className="overflow-x-auto max-w-full border border-border rounded-[var(--radius-md)]"><table className="w-full text-left" aria-label="Données logistiques"><thead><tr>{fields[resource].map(field=><th key={field.key} scope="col" className="p-[1rem] bg-bg-light whitespace-nowrap">{field.label}</th>)}{resource==='delivery'&&<th scope="col" className="p-[1rem] bg-bg-light">Action</th>}{resource==='delivery-summary'&&<th scope="col" className="p-[1rem] bg-bg-light">Détail</th>}{resource==='assignment'&&<th scope="col" className="p-[1rem] bg-bg-light">Affectation</th>}{resource==='run'&&<th scope="col" className="p-[1rem] bg-bg-light">Commandes</th>}{(resource==='assignment'||resource==='readiness')&&<th scope="col" className="p-[1rem] bg-bg-light">Préparation</th>}</tr></thead><tbody>{current.rows.map(row=><tr key={value(resource==='preparation'||resource==='delivery'?row.packaging_id:row.id)} className="border-t border-border">{fields[resource].map(field=><td key={field.key} className="p-[1rem] min-w-[8rem] break-words">{field.date?time(row[field.key]):field.key==='zone_id'?value(current.zones.find(zone=>zone.id===row.zone_id)?.label??row.zone_id):value(row[field.key])}</td>)}{(resource==='assignment'||resource==='readiness')&&<td className="p-[1rem]"><Button type="button" size="sm" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('preparation',run,value(row.order_id))}>Voir la préparation</Button></td>}{resource==='delivery'&&<td className="p-[1rem]">{current.runStatus==='partie'&&typeof row.remaining_quantity==='number'&&row.remaining_quantity>0&&<Button type="button" size="sm" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>{setDeliveryLine({id:value(row.packaging_id),remaining:Number(row.remaining_quantity)});setDeliveryAction('delivered');setEditing(current.actor);setFeedback(null);}}>Enregistrer une livraison ou un incident</Button>}</td>}{resource==='delivery-summary'&&<td className="p-[1rem]"><Button type="button" variant="outline" size="sm" disabled={busy||Boolean(pending)} onClick={()=>navigate('delivery',run,value(row.order_id))}>Voir la livraison</Button></td>}{resource==='assignment'&&<td className="p-[1rem]"><div className="flex flex-col gap-[0.5rem]">{current.runStatus==='brouillon'&&typeof row.revision==='number'&&<Button type="button" size="sm" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>{setChange({order:value(row.order_id),revision:Number(row.revision)});setEditing(current.actor);setFeedback(null);}}>Modifier l’affectation</Button>}<Button type="button" size="sm" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('history',run,value(row.order_id))}>Historique des affectations</Button></div></td>}{resource==='run'&&<td className="p-[1rem]"><Button type="button" size="sm" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('assignment',value(row.id))}>Voir les commandes</Button></td>}</tr>)}</tbody></table></div>}
    {resource==='delivery'&&<div className="mt-[2rem]"><h3 className="text-[1.8rem] font-semibold text-heading">Journal des livraisons</h3>{current.events.length===0?<p>Aucun événement enregistré.</p>:<div className="overflow-x-auto"><table aria-label="Journal des livraisons" className="w-full text-left"><thead><tr>{['Date (Dakar)','Conditionnement','Type','Quantité','Motif'].map(t=><th key={t} scope="col" className="p-[1rem]">{t}</th>)}</tr></thead><tbody>{current.events.map(event=><tr key={value(event.id)} className="border-t border-border"><td className="p-[1rem]">{time(event.created_at)}</td><td className="p-[1rem] break-all">{value(event.packaging_id)}</td><td className="p-[1rem]">{event.action==='delivered'?'Livraison':'Incident'}</td><td className="p-[1rem]">{value(event.quantity)}</td><td className="p-[1rem] break-words">{value(event.reason)}</td></tr>)}</tbody></table></div>}</div>}
    <p className="mt-[1rem]">100 résultats maximum par liste.</p>
   </>}
  </>}
 </section>;
}
