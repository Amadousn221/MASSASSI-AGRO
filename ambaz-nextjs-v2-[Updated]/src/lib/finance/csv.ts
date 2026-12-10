// Exact decimal CSV export; text cells cannot become spreadsheet formulas.
export type ReportKind='summary'|'flows'|'products';
export function reportKind(v:unknown):v is ReportKind{return v==='summary'||v==='flows'||v==='products';}
function textCell(value:unknown):string{
 if(typeof value!=='string')throw Error('invalid text cell');
 const safe=/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/u.test(value)||/^[\t\r\n]/.test(value)?"'"+value:value;
 return '"'+safe.replaceAll('"','""')+'"';
}
function decimal(value:unknown):string{
 if(value===null)return '';
 if(typeof value!=='string'||! /^-?[0-9]+(?:\.[0-9]+)?$/.test(value))throw Error('invalid decimal cell');
 return value;
}
function record(v:unknown):Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('invalid report');return v as Record<string,unknown>;}
export function financeCsv(input:unknown,kind:ReportKind):string|null{
 const d=record(input);if(d.integrity_ok!==true||d.basis!=='confirmation_cohort_current')throw Error('invalid report');
 const start=textCell(d.start),end=textCell(d.end);
 const prefix=[start,end,textCell('Africa/Dakar')];
 const header=['debut','fin','fuseau'];
 let columns:string[],rows:string[][];
 if(kind==='summary'){
  columns=['base','indicateur','valeur','unite','etat'];
  rows=[];
  for(const [key,basis] of [['cohort','cohorte_etat_actuel'],['economics','cohorte_etat_actuel'],['flow','flux_periode']] as const){
   const data=record(d[key]);
   for(const [metric,value] of Object.entries(data)){
    rows.push([...prefix,textCell(basis),textCell(metric),decimal(value),textCell(metric.endsWith('_xof')?'XOF':'nombre'),textCell(value===null?'indisponible':'connu')]);
   }
  }
 }else if(kind==='flows'){
  columns=['date','granularite','confirme_xof','encaissements_xof','corrections_xof'];
  if(!Array.isArray(d.series))throw Error('invalid series');
  rows=d.series.map(item=>{const r=record(item);return [...prefix,textCell(r.date),textCell(d.granularity),decimal(r.confirmed_xof),decimal(r.receipts_xof),decimal(r.corrections_xof)];});
 }else{
  if(d.products===null)return null;
  if(!Array.isArray(d.products))throw Error('invalid products');
  columns=['base','produit','conditionnement','unite','contenu','valeur_livree_xof','cout_livre_xof','marge_indicative_xof','lignes_cout_inconnu'];
  rows=d.products.map(item=>{const r=record(item);return [...prefix,textCell('cohorte_etat_actuel'),textCell(r.product_name),textCell(r.packaging_label),textCell(r.unit_code),decimal(r.pack_quantity),decimal(r.delivered_value_xof),decimal(r.delivered_cost_xof),decimal(r.goods_margin_xof),decimal(r.unknown_lines)];});
 }
 return '\uFEFF'+[header.concat(columns).join(';'),...rows.map(row=>row.join(';'))].join('\r\n')+'\r\n';
}
