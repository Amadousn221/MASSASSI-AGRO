import { EditorialDiagram } from '@/features/grocery-shop/components/EditorialDiagram';
import Link from 'next/link';
import { FieldIcon } from '@/features/grocery-shop/components/FieldIcon';
type Section = {title:string; paragraphs:string[]; bullets?:string[]; diagram?:'role'|'commitments'; id?:string};
type Props = {label:string;title:string;lead:string;sections:Section[];primary:[string,string];secondary?:[string,string];closing?:string};
export function EditorialPage({label,title,lead,sections,primary,secondary,closing}:Props){
 return <article className="field editorial-page">
  <header className="editorial-hero"><div className="field-wrap"><p className="field-label">{label}</p><h1>{title}</h1><p>{lead}</p><div className="editorial-actions"><Link className="field-btn" href={primary[1]}>{primary[0]} <FieldIcon name="arrow"/></Link>{secondary && <Link className="field-link" href={secondary[1]}>{secondary[0]}</Link>}</div></div></header>
  <div className="field-wrap editorial-sections">{sections.map((section,i)=><section key={section.title} id={section.id} className="editorial-section"><div><p className="field-label">{String(i+1).padStart(2,'0')}</p><h2>{section.title}</h2></div><div className="editorial-copy">{section.paragraphs.map(text=><p key={text}>{text}</p>)}{section.bullets && <ul>{section.bullets.map(text=><li key={text}>{text}</li>)}</ul>}{section.diagram && <div className="editorial-diagram"><EditorialDiagram kind={section.diagram}/></div>}</div></section>)}</div>
  <section className="gpc-section editorial-closing"><div className="field-wrap"><div><h2>Préparons votre prochain approvisionnement</h2><p>{closing ?? 'Précisez vos besoins et les quantités recherchées pour préparer votre demande.'}</p><p>Le canal de contact reste en préparation : le formulaire permet uniquement de copier un brouillon.</p></div><div><Link className="field-btn" href="/grocery/devis">Demander un devis <FieldIcon name="arrow"/></Link><Link className="field-link" href="/grocery/contact">Nous contacter</Link></div></div></section>
 </article>;
}
