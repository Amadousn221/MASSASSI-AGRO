'use client';
import Link from 'next/link';
import { useEffect,useRef,useState,type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { FinanceDashboard } from './FinanceDashboard';

type Balance={order_id:string;total_xof:string;reconciled_xof:string;remaining_xof:string;confirmed_at:string;payment_status:string};
type Event={id:string;action:'receipt'|'correction';amount_xof:string;method:string;internal_reference:string;corrects_id:string|null;reason:string;created_at:string};
type Data={actor_id:string;balances?:Balance[];balance?:Balance;events?:Event[];truncated:boolean};
type Payload={resource:'payment-event';order_id:string;action:'receipt'|'correction';amount_xof:string;method:string;internal_reference:string;corrects_id:string|null;reason:string;request_key:string};
type Pending={actor:string;payload:Payload};
const endpoint='/api/staff/finance';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const money=(v:string)=>/^[0-9]+$/.test(v)?new Intl.NumberFormat('fr-SN').format(BigInt(v))+' F CFA':'—';
const date=(v:string)=>new Date(v).toLocaleString('fr-SN',{timeZone:'Africa/Dakar'});
const states:Record<string,string>={non_rapproche:'Non rapproché',partiel:'Partiel',rapproche:'Rapproché'};
const methods=[{value:'cash',label:'Espèces'},{value:'mobile_money',label:'Mobile Money'},{value:'bank_transfer',label:'Virement'},{value:'other',label:'Autre'}];
export function FinanceContent({enabled,dashboardEnabled=false,exportEnabled=false}:{enabled:boolean;dashboardEnabled?:boolean;exportEnabled?:boolean}){
 const [order,setOrder]=useState(''),[version,setVersion]=useState(0),[data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[message,setMessage]=useState('');
 const [editing,setEditing]=useState<{actor:string;action:'receipt'|'correction';target?:Event}|null>(null);
 const [pending,setPending]=useState<Pending|null>(null),[busy,setBusy]=useState(false);
 const writing=useRef(false);
 function refresh(){setData(null);setError('');setVersion(v=>v+1);}
 function navigate(id:string){if(pending||writing.current)return;setOrder(id);setEditing(null);setMessage('');refresh();}
 useEffect(()=>{function invalidate(){setData(null);setError('');setVersion(v=>v+1);}window.addEventListener('focus',invalidate);window.addEventListener('pageshow',invalidate);document.addEventListener('visibilitychange',invalidate);return()=>{window.removeEventListener('focus',invalidate);window.removeEventListener('pageshow',invalidate);document.removeEventListener('visibilitychange',invalidate);};},[]);
 useEffect(()=>{
  if(!enabled||document.hidden)return;
  const controller=new AbortController();async function read(){try{
   const r=await fetch(endpoint+(order?'?resource=events&order='+encodeURIComponent(order):'?resource=balances'),{cache:'no-store',signal:controller.signal});
   if(controller.signal.aborted)return;
   if(!r.ok){setError(r.status===401?'Connexion du personnel requise.':r.status===403?'Accès refusé.':r.status===404?'Commande inaccessible.':'Finance indisponible.');return;}
   const body=await r.json() as Data;
   if(controller.signal.aborted)return;
   if(typeof body.actor_id!=='string'||(order?body.balance?.order_id!==order||!Array.isArray(body.events):!Array.isArray(body.balances)))throw Error('invalid');
   setData(body);
  }catch{if(!controller.signal.aborted)setError('Finance indisponible.');}}void read();return()=>controller.abort();
 },[enabled,order,version]);
 useEffect(()=>{if(!pending)return;function guard(e:BeforeUnloadEvent){e.preventDefault();e.returnValue='';}window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard);},[pending]);
 async function send(op:Pending){
  if(writing.current||data?.actor_id!==op.actor)return;
  writing.current=true;setBusy(true);setPending(op);setMessage('');
  try{
   const r=await fetch(endpoint,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json','X-Massassi-Actor':op.actor},body:JSON.stringify(op.payload)});
   const result=await r.json();
   if(r.ok&&typeof result.event?.id==='string'){setPending(null);setEditing(null);setMessage('Écriture enregistrée.');refresh();}
   else if([400,409,413,415].includes(r.status)){setPending(null);setEditing(null);setMessage('Écriture refusée. Vérifiez le solde, la référence et les montants.');refresh();}
   else{setMessage('Résultat non confirmé. Réessayez la même opération.');if(r.status===401||r.status===403)refresh();}
  }catch{setMessage('Résultat non confirmé. Réessayez la même opération.');}
  finally{writing.current=false;setBusy(false);}
 }
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!data?.balance||!editing||editing.actor!==data.actor_id||pending||writing.current)return;
  const f=new FormData(e.currentTarget),read=(name:string)=>String(f.get(name)??'').trim();
  const amount=read('amount'),reference=read('reference').toUpperCase(),reason=read('reason');
  if(!/^[1-9][0-9]{0,15}$/.test(amount)||BigInt(amount)>BigInt('1000000000000000')||!reason||f.get('confirmed')!=='on')return;
  if(editing.action==='receipt'&&BigInt(amount)>BigInt(data.balance.remaining_xof)){setMessage('Montant supérieur au solde.');return;}
  void send({actor:data.actor_id,payload:{resource:'payment-event',order_id:order,action:editing.action,amount_xof:amount,method:editing.target?.method??read('method'),internal_reference:reference,corrects_id:editing.target?.id??null,reason,request_key:crypto.randomUUID()}});
 }
 return <section className="container-main min-w-0 py-[4rem]">
  <div className="flex flex-wrap justify-between gap-[1rem] items-center mb-[2rem]"><div><p>MASSASSI-AGRO / Espace interne</p><h1 className="text-[2.8rem] font-semibold text-heading">Rapprochement financier</h1><p>Constats manuels, sans mouvement d’argent ni facturation automatique.</p></div><Link href="/login?espace=personnel" className="underline">Espace personnel</Link></div>
  {!enabled?<p role="status">Finance indisponible : recette locale non activée.</p>:<>
   <div className="flex flex-wrap gap-[1rem] mb-[2rem]">{order&&<Button type="button" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>navigate('')}>Retour aux commandes</Button>}<Button type="button" variant="outline" onClick={refresh}>Actualiser</Button></div>
   {message&&data&&(!pending||pending.actor===data.actor_id)&&<p role="status">{message}</p>}
   {error?<p role="alert">{error} <Link href="/login?espace=personnel" className="underline">Connexion</Link></p>:!data?<p role="status">Chargement…</p>:<>
    {pending&&pending.actor!==data.actor_id&&<p role="alert">Reconnectez-vous au compte initial pour vérifier l’opération.</p>}
    {!order&&<>{dashboardEnabled&&<FinanceDashboard key={data.actor_id+':'+version} actor={data.actor_id} exportEnabled={exportEnabled}/>}<form onSubmit={e=>{e.preventDefault();const id=String(new FormData(e.currentTarget).get('order')??'').trim();if(uuid.test(id))navigate(id);}} className="flex flex-col sm:flex-row items-end gap-[1rem] mb-[2rem]"><Input id="finance-search" name="order" label="Référence exacte de commande" required pattern="[0-9a-f-]{36}" /><Button type="submit" variant="outline">Rechercher la commande</Button></form>
     <h2 className="text-[2rem] font-semibold text-heading mb-[1rem]">Commandes confirmées</h2>
     {data.truncated&&<p>100 dernières commandes uniquement. Recherchez une référence exacte pour les autres.</p>}
     {!data.balances?.length?<p>Aucune commande confirmée.</p>:<div className="overflow-x-auto max-w-full"><table aria-label="Soldes des commandes" className="w-full text-left"><thead><tr>{['Commande','Montant confirmé','Rapproché','Solde','État','Action'].map(t=><th key={t} scope="col" className="p-[1rem] bg-bg-light">{t}</th>)}</tr></thead><tbody>{data.balances.map(b=><tr key={b.order_id} className="border-t border-border"><td className="p-[1rem] break-all">{b.order_id}</td><td className="p-[1rem] whitespace-nowrap">{money(b.total_xof)}</td><td className="p-[1rem] whitespace-nowrap">{money(b.reconciled_xof)}</td><td className="p-[1rem] whitespace-nowrap">{money(b.remaining_xof)}</td><td className="p-[1rem]">{states[b.payment_status]??'—'}</td><td className="p-[1rem]"><Button type="button" size="sm" variant="outline" onClick={()=>navigate(b.order_id)}>Voir le rapprochement</Button></td></tr>)}</tbody></table></div>}
    </>}
    {order&&data.balance&&<><h2 className="text-[2rem] font-semibold text-heading">Rapprochement de la commande</h2><p className="break-all mb-[1rem]">{order}</p>
     <div className="grid grid-cols-1 sm:grid-cols-3 gap-[1rem] mb-[2rem]">{[{label:'Montant confirmé',value:data.balance.total_xof},{label:'Rapproché net',value:data.balance.reconciled_xof},{label:'Solde à rapprocher',value:data.balance.remaining_xof}].map(x=><div key={x.label} className="border border-border rounded-[var(--radius-md)] p-[1.5rem]"><p>{x.label}</p><p className="text-[2.2rem] font-semibold text-heading break-words">{money(x.value)}</p></div>)}</div>
     <p className="mb-[1rem]">{states[data.balance.payment_status]} · Confirmée le {date(data.balance.confirmed_at)} (Dakar)</p>
     {data.balance.remaining_xof!=='0'&&<Button type="button" variant="dark" disabled={busy||Boolean(pending)} onClick={()=>{setEditing({actor:data.actor_id,action:'receipt'});setMessage('');}}>Enregistrer un encaissement</Button>}
     {editing?.actor===data.actor_id&&<form key={editing.target?.id??'receipt'} onSubmit={submit} className="border border-border rounded-[var(--radius-md)] p-[2rem] my-[2rem] max-w-[60rem]">
      <fieldset disabled={busy||Boolean(pending)} className="flex flex-col gap-[1rem] min-w-0"><h3 className="font-semibold text-heading">{editing.action==='receipt'?'Nouvel encaissement':'Correction d’une écriture'}</h3>
      {editing.target&&<p>Écriture d’origine : {editing.target.internal_reference} — {money(editing.target.amount_xof)}. Le plafond restant est contrôlé en base. Cette correction ne rembourse pas de fonds.</p>}
      <Input id="finance-amount" name="amount" label="Montant entier (FCFA)" inputMode="numeric" pattern="[1-9][0-9]{0,15}" maxLength={16} required/>
      {!editing.target&&<Select id="finance-method" name="method" label="Moyen de règlement" options={methods} required/>}
      <Input id="finance-ref" name="reference" label="Référence interne unique" maxLength={80} required/>
      <Input id="finance-reason" name="reason" label="Motif ou constat" maxLength={300} required/>
      <label className="flex gap-[1rem]"><input type="checkbox" name="confirmed" required/>Je confirme avoir vérifié cette écriture.</label>
      {!pending&&<Button type="submit" variant="dark">Confirmer l’écriture</Button>}</fieldset>
      {pending?<Button type="button" variant="dark" disabled={busy} onClick={()=>void send(pending)}>Réessayer la même opération</Button>:<Button type="button" variant="outline" onClick={()=>setEditing(null)}>Annuler la saisie</Button>}
     </form>}
     <h3 className="text-[1.8rem] font-semibold text-heading mt-[2rem]">Historique des règlements</h3>
     {data.truncated&&<p>100 dernières écritures ; historique antérieur non affiché.</p>}
     {!data.events?.length?<p>Aucune écriture.</p>:<div className="overflow-x-auto max-w-full"><table aria-label="Historique des règlements" className="w-full text-left"><thead><tr>{['Date','Type','Montant','Référence','Motif','Action'].map(t=><th key={t} scope="col" className="p-[1rem] bg-bg-light">{t}</th>)}</tr></thead><tbody>{data.events.map(e=><tr key={e.id} className="border-t border-border"><td className="p-[1rem]">{date(e.created_at)}</td><td className="p-[1rem]">{e.action==='receipt'?'Encaissement':'Correction'}</td><td className="p-[1rem] whitespace-nowrap">{e.action==='correction'?'−':''}{money(e.amount_xof)}</td><td className="p-[1rem] break-all">{e.internal_reference}</td><td className="p-[1rem] break-words">{e.reason}</td><td className="p-[1rem]">{e.action==='receipt'&&<Button type="button" size="sm" variant="outline" disabled={busy||Boolean(pending)} onClick={()=>{setEditing({actor:data.actor_id,action:'correction',target:e});setMessage('');}}>Corriger</Button>}</td></tr>)}</tbody></table></div>}
    </>}
   </>}
  </>}
 </section>;
}
