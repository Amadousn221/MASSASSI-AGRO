'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { formatXof } from '@/lib/catalogue/presentation';

type Resource = 'suppliers' | 'intentions' | 'purchases' | 'stock-lots' | 'receipts' | 'stock-history' | 'requests';
type Row = Record<string, unknown>;
type Result = { key: string; rows: Row[]; total: number; error: string; actor?: string; suppliers?: Row[]; packagings?: Row[]; orders?: Row[] };
type Action = 'supplier' | 'intention' | 'purchase' | 'receipt' | 'stock-loss' | 'stock-event';
type Selection = { action: Action; target: string; label: string; actor: string; packaging?: string };
type Pending = { actor: string; payload: Record<string, string | number | null> };
const actionLabels: Record<Action,string> = {supplier:'Créer un fournisseur',intention:'Créer une intention d’achat','stock-event':'Gérer une réservation ou sortie',purchase:'Enregistrer un achat',receipt:'Enregistrer une réception','stock-loss':'Déclarer une perte'};
type Column = [string, string, boolean?];
const tabs = [
  { id:'suppliers', label:'Fournisseurs' },
  { id:'intentions', label:'Intentions d’achat' },
  { id:'purchases', label:'Achats enregistrés' },
  { id:'stock-lots', label:'Stocks' },
  { id:'requests', label:'Demandes clients' },
] as const;
const columns: Record<Resource, Column[]> = {
  requests: [['id','Demande'],['customer_id','Entreprise (ID)'],['created_at','Date'],['estimated_subtotal_xof','Montant indicatif',true],['commercial_status','État commercial']],
  suppliers: [['code','Code'],['business_name','Fournisseur'],['active','Actif']],
  intentions: [['id','Référence'],['supplier_id','Fournisseur (ID)'],['packaging_id','Conditionnement (ID)'],['quantity','Quantité'],['estimated_cost_xof','Coût estimé',true],['status','État']],
  purchases: [['external_reference','Référence externe'],['packaging_label','Conditionnement'],['quantity','Quantité'],['unit_cost_xof','Coût unitaire',true],['total_cost_xof','Coût total',true]],
  'stock-lots': [['receipt_id','Lot'],['packaging_label','Conditionnement'],['pack_quantity','Quantité par conditionnement'],['unit_code','Unité'],['accepted_quantity','Reçu'],['physical_quantity','Physique'],['reserved_quantity','Réservé'],['available_quantity','Disponible interne'],['lost_quantity','Pertes'],['dispatched_quantity','Sorti']],
  'stock-history': [['created_at','Date UTC'],['source','Source'],['action','Mouvement'],['quantity','Quantité'],['order_id','Commande'],['reason','Motif']],
  receipts: [['receipt_seq','Séquence'],['accepted_quantity','Accepté'],['rejected_quantity','Rejeté'],['rejection_reason','Motif du rejet'],['cumulative_accounted','Cumul traité']],
};
function display(value: unknown, money?: boolean) {
  if (value === null || value === undefined) return money ? 'À confirmer' : '—';
  if (money && typeof value === 'number' && Number.isSafeInteger(value)) return formatXof(value);
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '—';
}
function isRow(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function OperationsPageContent({ enabled, logisticsEnabled=false }: { enabled: boolean; logisticsEnabled?: boolean }) {
  const [resource,setResource] = useState<Resource>('suppliers');
  const [purchase,setPurchase] = useState('');
  const [page,setPage] = useState(1);
  const [revision,setRevision] = useState(0);
  const [visible,setVisible] = useState(true);
  const [result,setResult] = useState<Result|null>(null);
  const [selection,setSelection] = useState<Selection|null>(null);
  const [pending,setPending] = useState<Pending|null>(null);
  const [busy,setBusy] = useState(false);
  const [feedback,setFeedback] = useState<{text:string;error:boolean;actor:string}|null>(null);
  const writing=useRef(false);
  const key = [resource,purchase,page,revision].join(':');
  useEffect(()=>{
    if(!pending)return;
    function guard(event:BeforeUnloadEvent){event.preventDefault();event.returnValue='';}
    window.addEventListener('beforeunload',guard);
    return ()=>window.removeEventListener('beforeunload',guard);
  },[pending]);
  useEffect(() => {
    function invalidate() {
      setVisible(!document.hidden);
      setResult(null);
      setRevision(value=>value+1);
    }
    document.addEventListener('visibilitychange',invalidate);
    window.addEventListener('pageshow',invalidate);
    window.addEventListener('focus',invalidate);
    return () => {
      document.removeEventListener('visibilitychange',invalidate);
      window.removeEventListener('pageshow',invalidate);
      window.removeEventListener('focus',invalidate);
    };
  },[]);
  useEffect(() => {
    if (!enabled || !visible) return;
    const controller = new AbortController();
    const params = new URLSearchParams({resource});
    if(resource==='stock-lots'){params.set('page',String(page));params.set('limit','25');}
    if(resource==='receipts')params.set('purchase',purchase);
    if(resource==='stock-history')params.set('receipt',purchase);
    async function read() {
      try {
        const response=await fetch('/api/staff/procurement?'+params.toString(),{cache:'no-store',signal:controller.signal});
        if(controller.signal.aborted)return;
        if(!response.ok){
          const error=response.status===401?'Connexion du personnel requise.':response.status===403?'Accès refusé : rôle Opérations et double authentification requis.':'Service indisponible. Réessayez.';
          setResult({key,rows:[],total:0,error});return;
        }
        const data:unknown=await response.json();
        if(controller.signal.aborted)return;
        if(!isRow(data))throw Error('invalid response');
        const rows=data[resource==='stock-lots'?'stock_lots':resource==='stock-history'?'stock_history':resource];
        if(!Array.isArray(rows)||!rows.every(isRow))throw Error('invalid rows');
        const total=resource==='stock-lots'&&isRow(data.pagination)?data.pagination.total:rows.length;
        if(typeof total!=='number'||!Number.isSafeInteger(total)||total<0)throw Error('invalid count');
        if(typeof data.actor_id!=='string'||!data.actor_id)throw Error('invalid actor');
        const options=(field:string)=>{const list=data[field];return Array.isArray(list)&&list.every(isRow)?list:[];};
        setResult({key,rows,total,error:'',actor:data.actor_id,suppliers:options('supplier_options'),packagings:options('packaging_options'),orders:options('order_options')});
      }catch{if(!controller.signal.aborted)setResult({key,rows:[],total:0,error:'Service indisponible. Réessayez.'});}
    }
    void read();
    return ()=>controller.abort();
  },[enabled,visible,key,resource,page,purchase]);
  const current=visible&&result?.key===key?result:null;
  function navigate(next:Resource,id=''){
    if(pending||writing.current)return;
    setSelection(null);setFeedback(null);setResult(null);setResource(next);setPurchase(id);setPage(1);setRevision(value=>value+1);
  }
  function refresh(){setResult(null);setRevision(value=>value+1);}
  function choose(action:Action,target='',label='',packaging?:string){
    if(!current?.actor||pending||writing.current)return;
    setFeedback(null);setSelection({action,target,label,actor:current.actor,packaging});
  }
  async function send(operation:Pending){
    if(writing.current||current?.actor!==operation.actor)return;
    writing.current=true;setBusy(true);setPending(operation);setFeedback(null);
    const notify=(text:string,error:boolean)=>setFeedback({text,error,actor:operation.actor});
    try{
      const response=await fetch('/api/staff/procurement',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Massassi-Actor':operation.actor},body:JSON.stringify(operation.payload)});
      if(response.status===200||response.status===201){
        const data:unknown=await response.json();
        const field=operation.payload.resource==='stock-loss'?'loss':operation.payload.resource==='stock-event'?'event':String(operation.payload.resource);
        if(!isRow(data)||!isRow(data[field])||typeof data[field].id!=='string')throw Error('unconfirmed response');
        setPending(null);setSelection(null);notify('Opération enregistrée.',false);refresh();
      }else if([400,409,413,415].includes(response.status)){
        setPending(null);setSelection(null);
        notify(response.status===409?'Conflit ou référence déjà utilisée. Vérifiez les données actualisées avant toute nouvelle saisie.':'Données refusées. Vérifiez les champs avant une nouvelle saisie.',true);refresh();
      }else if(response.status===401||response.status===403){
        notify('Accès refusé. Ne soumettez pas cette opération depuis un autre compte.',true);refresh();
      }else{
        notify('Enregistrement non confirmé. Réessayez la même opération sans modifier les données.',true);
      }
    }catch{notify('Enregistrement non confirmé. Réessayez la même opération sans modifier les données.',true);}
    finally{writing.current=false;setBusy(false);}
  }
  function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!selection||pending||writing.current||current?.actor!==selection.actor)return;
    const form=new FormData(event.currentTarget);
    const value=(name:string)=>String(form.get(name)??'').trim();
    const amount=(name:string)=>Number(value(name));
    const action=selection.action;
    let payload:Pending['payload'];
    if(action==='supplier')payload={resource:action,code:value('code').toUpperCase(),business_name:value('business_name')};
    else if(action==='intention')payload={resource:action,supplier_id:value('supplier_id'),packaging_id:value('packaging_id'),quantity:amount('quantity'),proposed_unit_cost_xof:value('proposed_unit_cost_xof')?amount('proposed_unit_cost_xof'):null,request_key:crypto.randomUUID()};
    else if(action==='stock-event')payload={resource:action,receipt_id:selection.target,order_id:value('order_id'),action:value('movement'),quantity:amount('quantity'),reason:value('reason'),request_key:crypto.randomUUID()};
    else if(action==='purchase')payload={resource:action,intention_id:selection.target,unit_cost_xof:amount('unit_cost_xof'),external_reference:value('external_reference'),request_key:crypto.randomUUID()};
    else if(action==='receipt'){
      const accepted=amount('accepted_quantity'),rejected=amount('rejected_quantity');
      if(accepted+rejected<1||(rejected>0&&!value('reason'))){setFeedback({text:'Indiquez une quantité positive et un motif si des marchandises sont rejetées.',error:true,actor:selection.actor});return;}
      payload={resource:action,purchase_id:selection.target,accepted_quantity:accepted,rejected_quantity:rejected,rejection_reason:rejected>0?value('reason'):null,request_key:crypto.randomUUID()};
    }else payload={resource:action,receipt_id:selection.target,quantity:amount('quantity'),reason:value('reason'),request_key:crypto.randomUUID()};
    void send({actor:selection.actor,payload});
  }
  const supplierOptions=[{value:'',label:'Sélectionner un fournisseur'},...(current?.suppliers??[]).map(row=>({value:String(row.id),label:String(row.code)+' — '+String(row.business_name)}))];
  const packagingOptions=[{value:'',label:'Sélectionner un conditionnement'},...(current?.packagings??[]).map(row=>({value:String(row.id),label:(isRow(row.catalog_products)?String(row.catalog_products.name)+' — ':'')+String(row.label)+' ('+String(row.quantity)+' '+String(row.unit_code)+')'}))];
  const orderOptions=[{value:'',label:'Sélectionner une commande confirmée'},...(current?.orders??[]).filter(row=>row.packaging_id===selection?.packaging).map(row=>({value:String(row.id),label:String(row.id)+' — '+String(row.quantity)+' commandé(s)'}))];
  return <section className="container-main py-[4rem] min-w-0">
    <div className="flex flex-wrap items-center justify-between gap-[1.5rem] mb-[2rem]">
      <div><p>MASSASSI-AGRO / Espace interne</p><h1 className="text-[2.8rem] font-semibold text-heading">Espace opérations</h1><p>Gestion locale : les achats enregistrés ne sont pas transmis aux fournisseurs.</p></div>
      <div className="flex flex-wrap gap-[1rem]">{logisticsEnabled&&current?.actor&&<Link href="/staff/logistics" className="underline">Planification logistique</Link>}<Link href="/login?espace=personnel" className="underline">Connexion du personnel</Link></div>
    </div>
    {!enabled?<p role="status">Espace opérations indisponible : recette locale non activée.</p>:<>
      <nav aria-label="Rubriques opérations" className="flex flex-wrap gap-[0.8rem] mb-[2rem]">
        {tabs.map(tab=><Button key={tab.id} type="button" size="sm" variant={resource===tab.id?'dark':'outline'} aria-pressed={resource===tab.id} disabled={Boolean(pending)||busy} onClick={()=>navigate(tab.id)}>{tab.label}</Button>)}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-[1rem] mb-[1.5rem]">
        <h2 className="text-[2rem] font-semibold text-heading">{resource==='receipts'?'Réceptions de l’achat':resource==='stock-history'?'Historique du lot':tabs.find(tab=>tab.id===resource)?.label}</h2>
        <div className="flex flex-wrap gap-[0.8rem]">
          {resource==='stock-history'&&<Button type="button" size="sm" variant="outline" onClick={()=>navigate('stock-lots')}>Retour aux stocks</Button>}
          {resource==='receipts'&&<Button type="button" size="sm" variant="outline" disabled={Boolean(pending)||busy} onClick={()=>navigate('purchases')}>Retour aux achats</Button>}
          {current?.actor&&resource==='suppliers'&&<Button type="button" size="sm" variant="dark" disabled={Boolean(pending)||busy} onClick={()=>choose('supplier')}>Créer un fournisseur</Button>}
          {current?.actor&&resource==='intentions'&&<Button type="button" size="sm" variant="dark" disabled={Boolean(pending)||busy} onClick={()=>choose('intention')}>Créer une intention d’achat</Button>}
          {current?.actor&&resource==='receipts'&&<Button type="button" size="sm" variant="dark" disabled={Boolean(pending)||busy} onClick={()=>choose('receipt',purchase,purchase)}>Enregistrer une réception</Button>}
          <Button type="button" size="sm" variant="outline" onClick={refresh}>Actualiser</Button>
        </div>
      </div>
      {resource==='stock-history'&&<p className="break-all mb-[1rem]">Lot : {purchase} — 100 mouvements les plus récents, pertes historiques incluses.</p>}
      {resource==='receipts'&&<p className="break-all mb-[1rem]">Achat : {purchase}</p>}
      {resource==='stock-lots'&&<p className="mb-[1rem]">Disponible interne, non garanti à la vente. Quantités en conditionnements, sans addition entre unités incompatibles.</p>}
      {feedback&&current?.actor===feedback.actor&&<p className="mb-[1rem]" role={feedback.error?'alert':'status'}>{feedback.text}</p>}
      {pending&&current?.actor!==pending.actor&&<p role="alert">Une opération reste non confirmée. Revenez au compte initial et vérifiez son état avant une nouvelle saisie.</p>}
      {selection&&current?.actor===selection.actor&&<div className="border border-border rounded-[var(--radius-md)] p-[2rem] mb-[2rem]">
        <h3 className="text-[1.8rem] font-semibold text-heading mb-[1rem]">{actionLabels[selection.action]}</h3>
        {selection.label&&<p className="break-all mb-[1rem]">{selection.label}</p>}
        <form key={selection.action+selection.target} onSubmit={submit} className="flex flex-col gap-[1rem] max-w-[50rem]">
          <fieldset disabled={Boolean(pending)||busy} className="flex flex-col gap-[1rem] min-w-0">
            {selection.action==='supplier'&&<>
              <Input id="op-code" name="code" label="Code fournisseur" required maxLength={32} pattern="[A-Za-z0-9][A-Za-z0-9_-]{0,31}"/>
              <Input id="op-name" name="business_name" label="Nom du fournisseur" required maxLength={160}/>
            </>}
            {selection.action==='intention'&&<>
              <Select id="op-supplier" name="supplier_id" label="Fournisseur" required options={supplierOptions}/>
              <Select id="op-packaging" name="packaging_id" label="Conditionnement" required options={packagingOptions}/>
              <Input id="op-quantity" name="quantity" label="Quantité (conditionnements)" type="number" required min={1} max={999999} step={1}/>
              <Input id="op-estimate" name="proposed_unit_cost_xof" label="Coût unitaire estimé (FCFA, facultatif)" type="number" min={1} max={1000000000} step={1}/>
              <p>Listes limitées aux 100 premières références actives/publiées. Une intention ne constitue pas un achat.</p>
            </>}
            {selection.action==='stock-event'&&<>
              <Select id="op-order" name="order_id" label="Commande confirmée" required options={orderOptions}/>
              <Select id="op-movement" name="movement" label="Type de mouvement" required options={[{value:'',label:'Sélectionner un mouvement'},{value:'reserve',label:'Réserver'},{value:'release',label:'Libérer une réservation'},{value:'dispatch',label:'Enregistrer une sortie physique'}]}/>
              <Input id="op-quantity" name="quantity" label="Quantité (conditionnements)" type="number" required min={1} max={999999} step={1}/>
              <Input id="op-reason" name="reason" label="Motif du mouvement" required maxLength={300}/>
              <p>Commandes compatibles parmi les 100 dernières confirmées. Le serveur vérifie les reliquats, la disponibilité et les réservations existantes. Une sortie physique ne vaut pas preuve de livraison.</p>
            </>}
            {selection.action==='purchase'&&<>
              <Input id="op-cost" name="unit_cost_xof" label="Coût unitaire (FCFA)" type="number" required min={1} max={1000000000} step={1}/>
              <Input id="op-reference" name="external_reference" label="Référence externe" required maxLength={120}/>
            </>}
            {selection.action==='receipt'&&<>
              <Input id="op-accepted" name="accepted_quantity" label="Quantité acceptée" type="number" required min={0} max={999999} step={1} defaultValue={0}/>
              <Input id="op-rejected" name="rejected_quantity" label="Quantité rejetée" type="number" required min={0} max={999999} step={1} defaultValue={0}/>
              <Input id="op-reason" name="reason" label="Motif du rejet (si applicable)" maxLength={300}/>
            </>}
            {selection.action==='stock-loss'&&<>
              <Input id="op-loss" name="quantity" label="Quantité perdue (conditionnements)" type="number" required min={1} max={999999} step={1}/>
              <Input id="op-reason" name="reason" label="Motif de la perte" required maxLength={300}/>
            </>}
            <p>Vérifiez les quantités et références. L’enregistrement est définitif et contrôlé par le serveur.</p>
            {!pending&&<Button type="submit" variant="dark" disabled={busy}>Confirmer l’enregistrement</Button>}
          </fieldset>
          {pending?<><p>Ne quittez pas cette page tant que l’état de l’opération n’est pas vérifié.</p><Button type="button" variant="dark" disabled={busy} onClick={()=>void send(pending)}>Réessayer la même opération</Button></>:<Button type="button" variant="outline" disabled={busy} onClick={()=>setSelection(null)}>Annuler la saisie</Button>}
        </form>
      </div>}
      {!current?<p role="status">Chargement…</p>:current.error?<p role="alert">{current.error}</p>:<>
        <p role="status" className="mb-[1rem]">{resource==='stock-lots'?current.total+' lots au total':current.rows.length+' résultats affichés (100 maximum)'}</p>
        {current.rows.length===0?<p>Aucune donnée disponible.</p>:<div className="max-w-full overflow-x-auto border border-border rounded-[var(--radius-md)]">
          <table className="w-full text-left text-[1.4rem]" aria-label="Données opérations">
            <thead className="bg-bg-light text-heading"><tr>{columns[resource].map(([field,label])=><th className="px-[1.2rem] py-[1rem] whitespace-nowrap" scope="col" key={field}>{label}</th>)}{['purchases','intentions','stock-lots','requests'].includes(resource)&&<th scope="col" className="px-[1.2rem] py-[1rem]">Actions</th>}</tr></thead>
            <tbody>{current.rows.map((row,index)=><tr key={String(row.id??row.receipt_id??index)} className="border-t border-border">
              {columns[resource].map(([field,,money])=><td className="px-[1.2rem] py-[1rem] align-top break-words min-w-[8rem]" key={field}>{display(row[field],money)}</td>)}
              {resource==='requests'&&<td className="px-[1.2rem] py-[1rem]">{typeof row.id==='string'&&!pending&&<Link className="underline" href={'/order-offer?espace=personnel&request='+encodeURIComponent(row.id)}>Consulter la demande</Link>}</td>}
              {resource==='purchases'&&<td className="px-[1.2rem] py-[1rem]">{typeof row.id==='string'&&<Button type="button" size="sm" variant="outline" disabled={Boolean(pending)||busy} onClick={()=>navigate('receipts',String(row.id))}>Voir les réceptions</Button>}</td>}
              {resource==='intentions'&&<td className="px-[1.2rem] py-[1rem]">{typeof row.recorded_purchase_id==='string'?<span>Déjà enregistré</span>:typeof row.id==='string'&&<Button type="button" size="sm" variant="outline" disabled={Boolean(pending)||busy} onClick={()=>choose('purchase',String(row.id),'Intention '+String(row.id))}>Enregistrer un achat</Button>}</td>}
              {resource==='stock-lots'&&<td className="px-[1.2rem] py-[1rem]"><div className="flex flex-col gap-[0.6rem]">
                {typeof row.receipt_id==='string'&&<Button type="button" size="sm" variant="outline" disabled={Boolean(pending)||busy} onClick={()=>navigate('stock-history',String(row.receipt_id))}>Historique du lot</Button>}
                {typeof row.receipt_id==='string'&&typeof row.available_quantity==='number'&&row.available_quantity>0&&<Button type="button" size="sm" variant="outline" disabled={Boolean(pending)||busy} onClick={()=>choose('stock-loss',String(row.receipt_id),'Lot '+String(row.receipt_id))}>Déclarer une perte</Button>}
                {typeof row.receipt_id==='string'&&typeof row.packaging_id==='string'&&<Button type="button" size="sm" variant="outline" disabled={Boolean(pending)||busy} onClick={()=>choose('stock-event',String(row.receipt_id),'Lot '+String(row.receipt_id),String(row.packaging_id))}>Gérer une réservation ou sortie</Button>}
              </div></td>}
            </tr>)}</tbody>
          </table>
        </div>}
        {resource==='stock-lots'&&!pending&&<Pagination className="mt-[2rem]" currentPage={page} totalPages={Math.min(10000,Math.max(1,Math.ceil(current.total/25)))} onPageChange={next=>{setResult(null);setPage(next);}}/>}
      </>}
    </>}
  </section>;
}
