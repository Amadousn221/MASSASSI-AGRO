'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { formatXof } from '@/lib/catalogue/presentation';

type Resource = 'suppliers' | 'intentions' | 'purchases' | 'stock-lots' | 'receipts';
type Row = Record<string, unknown>;
type Result = { key: string; rows: Row[]; total: number; error: string };
type Column = [string, string, boolean?];
const tabs = [
  { id:'suppliers', label:'Fournisseurs' },
  { id:'intentions', label:'Intentions d’achat' },
  { id:'purchases', label:'Achats enregistrés' },
  { id:'stock-lots', label:'Stocks' },
] as const;
const columns: Record<Resource, Column[]> = {
  suppliers: [['code','Code'],['business_name','Fournisseur'],['active','Actif']],
  intentions: [['id','Référence'],['supplier_id','Fournisseur (ID)'],['packaging_id','Conditionnement (ID)'],['quantity','Quantité'],['estimated_cost_xof','Coût estimé',true],['status','État']],
  purchases: [['external_reference','Référence externe'],['packaging_label','Conditionnement'],['quantity','Quantité'],['unit_cost_xof','Coût unitaire',true],['total_cost_xof','Coût total',true]],
  'stock-lots': [['receipt_id','Lot'],['packaging_label','Conditionnement'],['pack_quantity','Quantité par conditionnement'],['unit_code','Unité'],['accepted_quantity','Reçu'],['physical_quantity','Physique'],['reserved_quantity','Réservé'],['available_quantity','Disponible interne'],['lost_quantity','Pertes'],['dispatched_quantity','Sorti']],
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

export function OperationsPageContent({ enabled }: { enabled: boolean }) {
  const [resource,setResource] = useState<Resource>('suppliers');
  const [purchase,setPurchase] = useState('');
  const [page,setPage] = useState(1);
  const [revision,setRevision] = useState(0);
  const [visible,setVisible] = useState(true);
  const [result,setResult] = useState<Result|null>(null);
  const key = [resource,purchase,page,revision].join(':');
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
        const rows=data[resource==='stock-lots'?'stock_lots':resource];
        if(!Array.isArray(rows)||!rows.every(isRow))throw Error('invalid rows');
        const total=resource==='stock-lots'&&isRow(data.pagination)?data.pagination.total:rows.length;
        if(typeof total!=='number'||!Number.isSafeInteger(total)||total<0)throw Error('invalid count');
        setResult({key,rows,total,error:''});
      }catch{if(!controller.signal.aborted)setResult({key,rows:[],total:0,error:'Service indisponible. Réessayez.'});}
    }
    void read();
    return ()=>controller.abort();
  },[enabled,visible,key,resource,page,purchase]);
  const current=visible&&result?.key===key?result:null;
  function navigate(next:Resource,id=''){
    setResult(null);setResource(next);setPurchase(id);setPage(1);setRevision(value=>value+1);
  }
  function refresh(){setResult(null);setRevision(value=>value+1);}
  return <section className="container-main py-[4rem] min-w-0">
    <div className="flex flex-wrap items-center justify-between gap-[1.5rem] mb-[2rem]">
      <div><p>MASSASSI-AGRO / Espace interne</p><h1 className="text-[2.8rem] font-semibold text-heading">Espace opérations</h1><p>Consultation locale uniquement. Aucun mouvement ni achat transmis depuis cette interface.</p></div>
      <Link href="/login?espace=personnel" className="underline">Connexion du personnel</Link>
    </div>
    {!enabled?<p role="status">Espace opérations indisponible : recette locale non activée.</p>:<>
      <nav aria-label="Rubriques opérations" className="flex flex-wrap gap-[0.8rem] mb-[2rem]">
        {tabs.map(tab=><Button key={tab.id} type="button" size="sm" variant={resource===tab.id?'dark':'outline'} aria-pressed={resource===tab.id} onClick={()=>navigate(tab.id)}>{tab.label}</Button>)}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-[1rem] mb-[1.5rem]">
        <h2 className="text-[2rem] font-semibold text-heading">{resource==='receipts'?'Réceptions de l’achat':tabs.find(tab=>tab.id===resource)?.label}</h2>
        <div className="flex flex-wrap gap-[0.8rem]">
          {resource==='receipts'&&<Button type="button" size="sm" variant="outline" onClick={()=>navigate('purchases')}>Retour aux achats</Button>}
          <Button type="button" size="sm" variant="outline" onClick={refresh}>Actualiser</Button>
        </div>
      </div>
      {resource==='receipts'&&<p className="break-all mb-[1rem]">Achat : {purchase}</p>}
      {resource==='stock-lots'&&<p className="mb-[1rem]">Disponible interne, non garanti à la vente. Quantités en conditionnements, sans addition entre unités incompatibles.</p>}
      {!current?<p role="status">Chargement…</p>:current.error?<p role="alert">{current.error}</p>:<>
        <p role="status" className="mb-[1rem]">{resource==='stock-lots'?current.total+' lots au total':current.rows.length+' résultats affichés (100 maximum)'}</p>
        {current.rows.length===0?<p>Aucune donnée disponible.</p>:<div className="max-w-full overflow-x-auto border border-border rounded-[var(--radius-md)]">
          <table className="w-full text-left text-[1.4rem]" aria-label="Données opérations">
            <thead className="bg-bg-light text-heading"><tr>{columns[resource].map(([field,label])=><th className="px-[1.2rem] py-[1rem] whitespace-nowrap" scope="col" key={field}>{label}</th>)}{resource==='purchases'&&<th scope="col" className="px-[1.2rem] py-[1rem]">Réceptions</th>}</tr></thead>
            <tbody>{current.rows.map((row,index)=><tr key={String(row.id??row.receipt_id??index)} className="border-t border-border">
              {columns[resource].map(([field,,money])=><td className="px-[1.2rem] py-[1rem] align-top break-words min-w-[8rem]" key={field}>{display(row[field],money)}</td>)}
              {resource==='purchases'&&<td className="px-[1.2rem] py-[1rem]">{typeof row.id==='string'&&<Button type="button" size="sm" variant="outline" onClick={()=>navigate('receipts',String(row.id))}>Voir les réceptions</Button>}</td>}
            </tr>)}</tbody>
          </table>
        </div>}
        {resource==='stock-lots'&&<Pagination className="mt-[2rem]" currentPage={page} totalPages={Math.min(10000,Math.max(1,Math.ceil(current.total/25)))} onPageChange={next=>{setResult(null);setPage(next);}}/>}
      </>}
    </>}
  </section>;
}
