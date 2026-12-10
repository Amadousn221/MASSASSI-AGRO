'use client';
import { useEffect,useRef,useState,type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
type Cohort={order_count:string;confirmed_xof:string;goods_xof:string;fees_xof:string;reconciled_xof:string;remaining_xof:string;paid:string;partial:string;unpaid:string};
type Economics={dispatched_cost_xof:string;delivered_value_xof:string;delivered_cost_xof:string|null;goods_margin_xof:string|null;unknown_lines:string};
type Flow={receipts_xof:string;corrections_xof:string;net_xof:string};
type Point={date:string;confirmed_xof:string;receipts_xof:string;corrections_xof:string};
type Product={packaging_id:string;product_name:string;packaging_label:string;unit_code:string;pack_quantity:string;delivered_value_xof:string;delivered_cost_xof:string|null;goods_margin_xof:string|null;unknown_lines:string};
type Dashboard={start:string;end:string;basis:string;integrity_ok:boolean;cohort:Cohort;economics:Economics;flow:Flow;granularity:'day'|'month';series:Point[];product_count:string;products:Product[]|null};
const zero=BigInt(0);
function money(v:string|null){return typeof v==='string'&&/^-?[0-9]+$/.test(v)?new Intl.NumberFormat('fr-SN').format(BigInt(v))+' F CFA':'Indisponible';}
function share(v:string,total:string){const t=BigInt(total);return t>zero?Number(BigInt(v)*BigInt(10000)/t)/100:0;}
function today(){return new Date().toISOString().slice(0,10);}
function monthStart(){return today().slice(0,7)+'-01';}
const shortDate=(v:string)=>v.slice(8)+'/'+v.slice(5,7);
export function FinanceDashboard({actor,exportEnabled=false}:{actor:string;exportEnabled?:boolean}){
 const [period,setPeriod]=useState(()=>({start:monthStart(),end:today()}));
 const [data,setData]=useState<Dashboard|null>(null),[error,setError]=useState('');
 const [rev,setRev]=useState(0);
 const [exporting,setExporting]=useState(false),[exportError,setExportError]=useState('');
 const exportController=useRef<AbortController|null>(null);
 useEffect(()=>()=>exportController.current?.abort(),[]);
 async function download(kind:'summary'|'flows'|'products'){
  if(!exportEnabled||exportController.current||!data)return;
  const controller=new AbortController();exportController.current=controller;setExporting(true);setExportError('');
  try{
   const r=await fetch('/api/staff/finance?'+new URLSearchParams({resource:'export',kind,...period}),{cache:'no-store',signal:controller.signal,headers:{'X-Massassi-Actor':actor}});
   if(!r.ok){if(!controller.signal.aborted)setExportError(r.status===409?'Réduisez la période pour exporter les produits.':'Export indisponible ou accès refusé.');return;}
   if(!r.headers.get('content-type')?.startsWith('text/csv'))throw Error('invalid response');
   const blob=await r.blob();if(controller.signal.aborted)return;
   const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='massassi-finance-'+kind+'-'+period.start+'-'+period.end+'.csv';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch{if(!controller.signal.aborted)setExportError('Export indisponible.');}
  finally{if(exportController.current===controller){exportController.current=null;if(!controller.signal.aborted)setExporting(false);}}
 }
 useEffect(()=>{
  const controller=new AbortController();
  async function load(){try{
   const r=await fetch('/api/staff/finance?'+new URLSearchParams({resource:'dashboard',...period}),{cache:'no-store',signal:controller.signal});
   if(controller.signal.aborted)return;
   if(!r.ok){setError(r.status===400?'Période invalide (366 jours maximum).':r.status===403||r.status===401?'Accès refusé.':'Indicateurs indisponibles.');return;}
   const body=await r.json();
   if(body.actor_id!==actor||body.dashboard?.start!==period.start||body.dashboard?.end!==period.end||body.dashboard?.integrity_ok!==true||!Array.isArray(body.dashboard.series))throw Error('invalid');
   if(!controller.signal.aborted)setData(body.dashboard as Dashboard);
  }catch{if(!controller.signal.aborted)setError('Indicateurs indisponibles.');}}void load();return()=>controller.abort();
 },[actor,period,rev]);
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(exporting)return;setExportError('');const f=new FormData(e.currentTarget);const start=String(f.get('start')??''),end=String(f.get('end')??'');setData(null);setError('');setPeriod({start,end});setRev(v=>v+1);}
 const current=data?.start===period.start&&data?.end===period.end?data:null;
 const max=current?.series.reduce((max,row)=>[row.confirmed_xof,row.receipts_xof,row.corrections_xof].reduce((m,v)=>BigInt(v)>m?BigInt(v):m,max),zero)??zero;
 const c=current?.cohort;
 const states=c?[{name:'Rapprochées',value:c.paid,color:'#17805a'},{name:'Partielles',value:c.partial,color:'#d97706'},{name:'Non rapprochées',value:c.unpaid,color:'#64748b'}]:[];
 const a=c?share(c.paid,c.order_count):0,b=c?share(c.partial,c.order_count):0;
 return <section aria-label="Tableau de bord financier" className="mb-[3rem] border border-border rounded-[var(--radius-md)] p-[1.5rem] min-w-0">
  <h2 className="text-[2rem] font-semibold text-heading mb-[1rem]">Tableau de bord financier</h2>
  <form onSubmit={submit} className="flex flex-wrap items-end gap-[1rem] mb-[1.5rem]">
   <Input id="dashboard-start" name="start" label="Début de période" type="date" defaultValue={period.start} required/>
   <Input id="dashboard-end" name="end" label="Fin de période" type="date" defaultValue={period.end} required/>
   <Button type="submit" variant="dark" disabled={exporting}>Appliquer la période</Button>
  </form>
  <p className="mb-[1rem]">Période inclusive en heure de Dakar. Les soldes et marges de la cohorte des commandes confirmées pendant cette période sont leur état actuel. Les flux d’encaissement sont datés à l’enregistrement, toutes commandes confondues.</p>
  {error?<p role="alert">{error}</p>:!current||!c?<p role="status">Chargement des indicateurs…</p>:<>
   {exportEnabled&&<div className="mb-[2rem]">
    <div className="flex flex-wrap gap-[1rem]">
     <Button type="button" variant="outline" disabled={exporting} onClick={()=>void download('summary')}>Exporter la synthèse CSV</Button>
     <Button type="button" variant="outline" disabled={exporting} onClick={()=>void download('flows')}>Exporter les flux CSV</Button>
     <Button type="button" variant="outline" disabled={exporting||current.products===null} onClick={()=>void download('products')}>Exporter les produits CSV</Button>
    </div>
    {exportError&&<p role="alert">{exportError}</p>}
    <p className="mt-[0.5rem]">Les fichiers sont recalculés à la demande. Importer les montants comme texte dans un tableur pour préserver tous les chiffres.</p>
   </div>}
   <h3 className="font-semibold text-heading mb-[1rem]">Commandes confirmées dans la période</h3>
   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1rem] mb-[2rem]">
    {[{label:'Commandes',value:c.order_count},{label:'Montant commercial confirmé',value:money(c.confirmed_xof)},{label:'Rapproché net à date',value:money(c.reconciled_xof)},{label:'Solde à rapprocher à date',value:money(c.remaining_xof)}].map(x=><div key={x.label} className="border border-border rounded-[var(--radius-md)] p-[1.5rem] min-w-0"><p>{x.label}</p><p className="text-[2.2rem] font-semibold text-heading break-words">{x.value}</p></div>)}
   </div>
   <div className="grid grid-cols-1 lg:grid-cols-2 gap-[2rem] mb-[2rem]">
    <div className="min-w-0 border border-border rounded-[var(--radius-md)] p-[1.5rem]">
     <h3 className="font-semibold text-heading mb-[1rem]">État du rapprochement des commandes</h3>
     <div className="flex flex-wrap items-center gap-[2rem]">
      <div role="img" aria-label={'Rapprochées '+c.paid+', partielles '+c.partial+', non rapprochées '+c.unpaid} className="rounded-full flex justify-center items-center shrink-0" style={{width:132,height:132,background:c.order_count==='0'?'#cbd5e1':'conic-gradient(#17805a 0 '+a+'%, #d97706 '+a+'% '+(a+b)+'%, #64748b '+(a+b)+'% 100%)'}}><div className="bg-white rounded-full flex flex-col items-center justify-center" style={{width:92,height:92}}><strong>{c.order_count}</strong><span>Commandes</span></div></div>
      <div className="flex flex-col gap-[0.8rem]">{states.map(s=><p key={s.name} className="flex items-center gap-[0.8rem]"><span aria-hidden="true" style={{background:s.color,width:10,height:10,borderRadius:4}}/>{s.name} : <strong>{s.value}</strong></p>)}</div>
     </div>
    </div>
    <div className="min-w-0 border border-border rounded-[var(--radius-md)] p-[1.5rem]">
     <h3 className="font-semibold text-heading mb-[1rem]">Flux financiers de la période</h3>
     <p>Encaissements constatés : <strong>{money(current.flow.receipts_xof)}</strong></p><p>Corrections : <strong>{money(current.flow.corrections_xof)}</strong></p><p>Net : <strong>{money(current.flow.net_xof)}</strong></p>
     <p className="mt-[1rem]">Les corrections ne sont pas des remboursements ; aucun solde bancaire n’est calculé.</p>
    </div>
   </div>
   <div className="border border-border rounded-[var(--radius-md)] p-[1.5rem] mb-[2rem] min-w-0">
    <h3 className="font-semibold text-heading">Évolution des confirmations et écritures</h3>
    <p className="mb-[1rem]">Confirmations en gris, encaissements en vert, corrections en orange. {current.granularity==='day'?'Par jour':'Par mois'}.</p>
    <div className="overflow-x-auto max-w-full"><div className="flex items-end gap-[0.5rem] min-w-max" role="img" aria-label="Graphique des confirmations, encaissements et corrections ; valeurs exactes dans le tableau ci-dessous">
     {current.series.map(row=><div key={row.date} className="flex flex-col items-center gap-[0.4rem]" style={{width:44}}><div className="flex items-end gap-[2px]" style={{height:120}}>{([{v:row.confirmed_xof,c:'#64748b'},{v:row.receipts_xof,c:'#17805a'},{v:row.corrections_xof,c:'#d97706'}]).map((x,i)=><div key={i} style={{background:x.c,width:10,height:max>zero?Number(BigInt(x.v)*BigInt(120)/max):0}}/>)}</div><span className="text-[1.1rem]">{current.granularity==='day'?shortDate(row.date):row.date.slice(0,7)}</span></div>)}
    </div></div>
    <details className="mt-[1rem]"><summary className="cursor-pointer">Valeurs exactes du graphique</summary><div className="overflow-x-auto"><table aria-label="Flux de la période" className="w-full text-left"><thead><tr>{['Date','Confirmé','Encaissements','Corrections'].map(t=><th scope="col" key={t} className="p-[1rem]">{t}</th>)}</tr></thead><tbody>{current.series.map(row=><tr key={row.date} className="border-t border-border"><td className="p-[1rem]">{row.date}</td><td className="p-[1rem] whitespace-nowrap">{money(row.confirmed_xof)}</td><td className="p-[1rem] whitespace-nowrap">{money(row.receipts_xof)}</td><td className="p-[1rem] whitespace-nowrap">{money(row.corrections_xof)}</td></tr>)}</tbody></table></div></details>
   </div>
   <h3 className="font-semibold text-heading mb-[1rem]">Rentabilité marchandise de la cohorte à date</h3>
   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1rem] mb-[1rem]">{[{label:'Coût des sorties',v:current.economics.dispatched_cost_xof},{label:'Valeur livrée',v:current.economics.delivered_value_xof},{label:'Coût livré attribuable',v:current.economics.delivered_cost_xof},{label:'Marge marchandise indicative',v:current.economics.goods_margin_xof}].map(x=><div key={x.label} className="border border-border rounded-[var(--radius-md)] p-[1.5rem] min-w-0"><p>{x.label}</p><p className="font-semibold text-[2rem] break-words">{money(x.v)}</p></div>)}</div>
   {current.economics.unknown_lines!=='0'&&<p role="status">Marge non calculable : {current.economics.unknown_lines} ligne(s) à coût livré non attribuable.</p>}
   <p className="mb-[1rem]">Hors frais logistiques réels, fiscalité, pertes et retours ; ce n’est ni un chiffre d’affaires comptable ni une marge nette.</p>
   <h3 className="font-semibold text-heading">Rentabilité par produit et conditionnement</h3>
   {current.products===null?<p>Plus de 200 groupes ({current.product_count}). Réduisez la période ; les indicateurs globaux restent complets.</p>:current.products.length===0?<p>Aucune ligne confirmée dans la période.</p>:<div className="overflow-x-auto max-w-full"><table aria-label="Rentabilité des produits" className="w-full text-left"><thead><tr>{['Produit','Conditionnement','Valeur livrée','Coût livré','Marge indicative'].map(t=><th key={t} scope="col" className="p-[1rem] bg-bg-light">{t}</th>)}</tr></thead><tbody>{current.products.map((row,i)=><tr key={row.packaging_id+':'+i} className="border-t border-border"><td className="p-[1rem]">{row.product_name}</td><td className="p-[1rem]">{row.packaging_label} · {row.pack_quantity} {row.unit_code}</td><td className="p-[1rem] whitespace-nowrap">{money(row.delivered_value_xof)}</td><td className="p-[1rem] whitespace-nowrap">{money(row.delivered_cost_xof)}</td><td className="p-[1rem] whitespace-nowrap">{money(row.goods_margin_xof)}</td></tr>)}</tbody></table></div>}
  </>}
 </section>;
}
