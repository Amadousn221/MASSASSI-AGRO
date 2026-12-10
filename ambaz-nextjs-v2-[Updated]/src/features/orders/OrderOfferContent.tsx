'use client';

import Link from 'next/link';
import { useEffect,useRef,useState,type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatXof } from '@/lib/catalogue/presentation';

type Item={packaging_id:string;name:string;packaging_label:string;quantity:number;amount_xof:number|null;line_subtotal_xof:number|null};
type Offer={id:string;terms:string;expires_at:string;subtotal_xof:number;fulfillment_fee_xof:number;total_xof:number;snapshot_items:Item[]};
type Tracking={status:'confirmed'|'departed'|'partial'|'delivered';lines:{packaging_id:string;dispatched_quantity:number;delivered_quantity:number;departed_at:string;last_delivery_at:string|null}[]};
type Payment={total_xof:string;reconciled_xof:string;remaining_xof:string;status:'non_rapproche'|'partiel'|'rapproche'};
type Data={payment?:Payment|null;tracking?:Tracking|null;actor_id:string;can_offer:boolean;can_accept:boolean;request:{id:string;snapshot_items:Item[]};offer:Offer|null;order:{id:string}|null};
type Payload={resource:'offer';order_request_id:string;proposed_prices:{packaging_id:string;amount_xof:number}[];fulfillment_fee_xof:number;terms:string;expires_at:string;request_key:string}|{resource:'accept';offer_id:string;request_key:string};
type Pending={actor:string;payload:Payload};
const endpoint='/api/order-confirmations';
const exactMoney=(v:string)=>/^[0-9]+$/.test(v)?new Intl.NumberFormat('fr-SN').format(BigInt(v))+' F CFA':'Indisponible';

export function OrderOfferContent({id,staff,enabled}:{id:string;staff:boolean;enabled:boolean}){
  const [version,setVersion]=useState(0);
  const [data,setData]=useState<Data|null>(null);
  const [error,setError]=useState('');
  const [message,setMessage]=useState('');
  const [pending,setPending]=useState<Pending|null>(null);
  const [busy,setBusy]=useState(false);
  const [agreement,setAgreement]=useState(false);
  const writing=useRef(false);
  function refresh(){setData(null);setError('');setAgreement(false);setVersion(v=>v+1);}
  useEffect(()=>{
    function invalidate(){setData(null);setError('');setAgreement(false);setVersion(v=>v+1);}
    window.addEventListener('focus',invalidate);
    window.addEventListener('pageshow',invalidate);
    document.addEventListener('visibilitychange',invalidate);
    return()=>{window.removeEventListener('focus',invalidate);window.removeEventListener('pageshow',invalidate);document.removeEventListener('visibilitychange',invalidate);};
  },[]);
  useEffect(()=>{
    if(!enabled||!id)return;
    const controller=new AbortController();
    async function read(){
      try{
        const r=await fetch(endpoint+'?request='+encodeURIComponent(id),{cache:'no-store',signal:controller.signal});
        if(controller.signal.aborted)return;
        if(!r.ok){setError(r.status===401?'Connexion requise.':r.status===404||r.status===403?'Demande inaccessible.':'Service indisponible.');return;}
        const body=await r.json() as Data;
        if(controller.signal.aborted)return;
        if(typeof body.actor_id!=='string'||body.request?.id!==id||!Array.isArray(body.request.snapshot_items)||(staff?!body.can_offer:!body.can_accept)){setError('Accès refusé.');return;}
        setData(body);
      }catch{if(!controller.signal.aborted)setError('Service indisponible.');}
    }
    void read();
    return()=>controller.abort();
  },[enabled,id,staff,version]);
  useEffect(()=>{
    if(!pending)return;
    function guard(e:BeforeUnloadEvent){e.preventDefault();e.returnValue='';}
    window.addEventListener('beforeunload',guard);
    return()=>window.removeEventListener('beforeunload',guard);
  },[pending]);
  async function send(op:Pending){
    if(writing.current||data?.actor_id!==op.actor)return;
    writing.current=true;setBusy(true);setPending(op);setMessage('');
    try{
      const r=await fetch(endpoint,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json','X-Massassi-Actor':op.actor},body:JSON.stringify(op.payload)});
      const result=await r.json();
      if(r.ok&&typeof result[op.payload.resource==='offer'?'offer':'order']?.id==='string'){
        setPending(null);setMessage(op.payload.resource==='offer'?'Offre enregistrée.':'Commande confirmée.');refresh();
      }else if([400,409,413,415].includes(r.status)){
        setPending(null);setMessage('Opération refusée ou déjà enregistrée. Vérifiez le statut et les conditions avant toute nouvelle action.');refresh();
      }else{setMessage('Résultat non confirmé. Réessayez avec la même référence et le même compte.');if(r.status===401||r.status===403)refresh();}
    }catch{setMessage('Résultat non confirmé. Réessayez avec la même référence.');}
    finally{writing.current=false;setBusy(false);}
  }
  function propose(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!data?.can_offer||data.offer||pending||writing.current)return;
    const form=new FormData(e.currentTarget);
    const value=(key:string)=>String(form.get(key)??'').trim();
    const expiry=Date.parse(value('expiry')+'Z');
    if(!Number.isFinite(expiry)){setMessage('Date de validité incorrecte.');return;}
    const proposed_prices=data.request.snapshot_items.map(item=>({packaging_id:item.packaging_id,amount_xof:Number(value('price-'+item.packaging_id))}));
    void send({actor:data.actor_id,payload:{resource:'offer',order_request_id:id,proposed_prices,fulfillment_fee_xof:Number(value('fee')),terms:value('terms'),expires_at:new Date(expiry).toISOString(),request_key:crypto.randomUUID()}});
  }
  function accept(){
    if(!data?.can_accept||!data.offer||data.order||!agreement||pending||writing.current)return;
    void send({actor:data.actor_id,payload:{resource:'accept',offer_id:data.offer.id,request_key:crypto.randomUUID()}});
  }
  return <section className="container-main py-[4rem] min-w-0">
    <div className="flex flex-wrap justify-between items-center gap-[1rem] mb-[2rem]"><h1 className="text-[2.8rem] font-semibold text-heading">Offre commerciale</h1><Link className="underline" href={staff?'/staff/operations':'/cart'}>Retour {staff?'aux opérations':'au panier'}</Link></div>
    {!enabled||!id?<p role="status">Offre indisponible : recette locale non activée ou référence absente.</p>:<>
      <p className="break-all mb-[1rem]">Demande : {id}</p>
      <Button type="button" variant="outline" size="sm" onClick={refresh}>Actualiser le statut</Button>
      {error&&<p role="alert" className="my-[1rem]">{error} <Link className="underline" href={staff?'/login?espace=personnel':'/login'}>Connexion</Link></p>}
      {!data&&!error&&<p role="status">Chargement…</p>}
      {data&&<div className="mt-[2rem] max-w-[70rem]">
        {data.order?<p role="status" className="break-all font-semibold">Commande confirmée : {data.order.id}</p>:<p>{data.offer?'Offre proposée — accord client requis.':'Demande non engageante, en attente d’offre.'}</p>}
        <div className="border border-border rounded-[var(--radius-md)] p-[2rem] my-[2rem]">
          <h2 className="text-[2rem] font-semibold text-heading mb-[1rem]">{data.offer?'Conditions proposées':'Produits demandés'}</h2>
          {(data.offer?.snapshot_items??data.request.snapshot_items).map(item=><div className="border-b border-border py-[1rem]" key={item.packaging_id}><p className="font-semibold">{item.name} — {item.packaging_label}</p><p>{item.quantity} conditionnement(s) · {item.amount_xof===null?'Tarif à confirmer':formatXof(item.amount_xof)+' / conditionnement'}</p>{data.offer&&item.line_subtotal_xof!==null&&<p>{formatXof(item.line_subtotal_xof)}</p>}</div>)}
          {data.offer&&<div className="mt-[1rem] flex flex-col gap-[0.5rem]">
            <p>Sous-total : {formatXof(data.offer.subtotal_xof)}</p><p>Frais : {formatXof(data.offer.fulfillment_fee_xof)}</p><p className="font-semibold text-[1.8rem]">Total : {formatXof(data.offer.total_xof)}</p>
            <p>Valable jusqu’au {new Date(data.offer.expires_at).toLocaleString('fr-SN',{timeZone:'Africa/Dakar'})} (Dakar)</p><p className="whitespace-pre-wrap break-words">{data.offer.terms}</p>
          </div>}
        </div>
        {!staff&&data.order&&data.payment&&<section aria-label="Suivi de mes règlements" className="border border-border rounded-[var(--radius-md)] p-[2rem] my-[2rem]">
          <h2 className="text-[2rem] font-semibold text-heading">Suivi de mes règlements</h2>
          <p className="font-semibold my-[1rem]">{({non_rapproche:'Aucun règlement rapproché',partiel:'Règlement partiellement rapproché',rapproche:'Règlement intégralement rapproché'})[data.payment.status]}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-[1rem]">{[{label:'Montant confirmé',value:data.payment.total_xof},{label:'Montant rapproché',value:data.payment.reconciled_xof},{label:'Solde à rapprocher',value:data.payment.remaining_xof}].map(item=><div key={item.label} className="border border-border rounded-[var(--radius-md)] p-[1rem] min-w-0"><p>{item.label}</p><p className="font-semibold break-words">{exactMoney(item.value)}</p></div>)}</div>
          <p className="mt-[1rem]">Ce suivi reflète les rapprochements enregistrés. Il ne constitue ni un reçu de paiement ni une facture et ne déclenche aucun paiement. Contactez notre équipe en cas de différence.</p>
        </section>}
        {!staff&&data.order&&data.tracking&&<section aria-label="Suivi de ma commande" className="border border-border rounded-[var(--radius-md)] p-[2rem] my-[2rem]">
          <h2 className="text-[2rem] font-semibold text-heading">Suivi de ma commande</h2>
          <p className="font-semibold my-[1rem]">{({confirmed:'Commande confirmée — départ non enregistré',departed:'En livraison',partial:'Livraison partielle',delivered:'Livraison complète'})[data.tracking.status]}</p>
          {data.tracking.lines.length>0&&<div className="flex flex-col gap-[1rem]">{data.tracking.lines.map(line=>{
            const item=data.offer?.snapshot_items.find(row=>row.packaging_id===line.packaging_id);
            const remaining=line.dispatched_quantity-line.delivered_quantity;
            return <div key={line.packaging_id} className="border-t border-border pt-[1rem]"><p className="font-semibold">{item?.name??'Produit'} — {item?.packaging_label??'Conditionnement'}</p><p>{line.delivered_quantity} / {line.dispatched_quantity} conditionnement(s) livré(s)</p><p>Reste à livrer : {remaining}</p><p>Départ enregistré le {new Date(line.departed_at).toLocaleString('fr-SN',{timeZone:'Africa/Dakar'})} (Dakar)</p>{line.last_delivery_at&&<p>Dernière livraison enregistrée le {new Date(line.last_delivery_at).toLocaleString('fr-SN',{timeZone:'Africa/Dakar'})} (Dakar)</p>}</div>;
          })}</div>}
          <p className="mt-[1rem]">Suivi basé sur les constats enregistrés par les opérations. Aucun horaire de livraison garanti.</p>
        </section>}
        {staff&&!data.offer&&<form className="flex flex-col gap-[1rem]" onSubmit={propose}>
          <fieldset disabled={busy||Boolean(pending)} className="flex flex-col gap-[1rem] min-w-0">
            <h2 className="text-[2rem] font-semibold text-heading">Établir une offre</h2>
            {data.request.snapshot_items.map((item,index)=><Input key={item.packaging_id} id={'offer-price-'+index} name={'price-'+item.packaging_id} label={'Prix unitaire FCFA — '+item.name+' / '+item.packaging_label} type="number" required min={1} max={1000000000} step={1} defaultValue={item.amount_xof??''}/>)}
            <Input id="offer-fee" name="fee" label="Frais (FCFA)" type="number" required min={0} max={1000000000} step={1}/>
            <Input id="offer-expiry" name="expiry" label="Date limite (heure de Dakar)" type="datetime-local" required/>
            <label htmlFor="offer-terms">Conditions commerciales</label><textarea className="border border-border rounded-[var(--radius-md)] p-[1rem]" id="offer-terms" name="terms" required maxLength={1000} rows={4}/>
            <p>Une seule offre par demande. Vérifiez les conditions avant enregistrement. Aucun paiement ni promesse de stock automatique.</p>
            {!pending&&<Button type="submit" variant="dark">Enregistrer l’offre</Button>}
          </fieldset>
        </form>}
        {!staff&&data.offer&&!data.order&&<div className="flex flex-col gap-[1rem]">
          <label className="flex items-start gap-[1rem]"><input type="checkbox" checked={agreement} disabled={busy||Boolean(pending)} onChange={e=>setAgreement(e.target.checked)}/>J’accepte les produits, le montant et les conditions de cette offre.</label>
          <Button type="button" variant="dark" disabled={!agreement||busy||Boolean(pending)} onClick={accept}>Accepter et confirmer la commande</Button>
          <p>La confirmation ne signifie ni paiement ni réservation automatique. Le serveur contrôle la validité de l’offre.</p>
        </div>}
        {pending&&data.actor_id===pending.actor&&<div className="mt-[1rem]"><p>Ne quittez pas la page avant vérification.</p><Button type="button" disabled={busy} variant="dark" onClick={()=>void send(pending)}>Réessayer la même opération</Button></div>}
        {pending&&data.actor_id!==pending.actor&&<p role="alert">Reconnectez-vous au compte initial pour vérifier l’opération.</p>}
      </div>}
      {message&&<p role="status" className="mt-[1rem]">{message}</p>}
    </>}
  </section>;
}
