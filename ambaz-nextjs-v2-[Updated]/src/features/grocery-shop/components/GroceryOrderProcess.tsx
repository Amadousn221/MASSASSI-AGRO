import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
const steps = [
  ['basket', 'Transmettez votre besoin', 'Indiquez-nous les produits recherchés, les quantités souhaitées et vos coordonnées. Vous pouvez demander plusieurs produits dans une même commande.'],
  ['list', 'Recevez notre proposition', 'Nous vérifions les disponibilités auprès de nos fournisseurs et vous communiquons les prix, les conditionnements et les conditions de commande.'],
  ['box', 'Confirmez votre commande', 'Après accord sur la proposition, vous confirmez votre commande selon les modalités de paiement convenues : paiement intégral ou acompte.'],
  ['truck', 'Organisez l’enlèvement', 'Nous vous communiquons le lieu et les modalités de mise à disposition. Vous organisez et prenez en charge l’enlèvement et le transport.'],
] as const;
export function GroceryOrderProcess() {
  return (
    <section id="commande" className="field-wrap field-process" aria-labelledby="order-title">
      <p className="field-label">Comment commander ?</p>
      <h2 id="order-title">Votre commande en quatre étapes</h2>
      <ol>{steps.map(([icon, title, text], i) => (
        <li key={title} className="gop-step">
          <div><FieldIcon name={icon}/><span>0{i + 1}</span></div>
          <h3>{title}</h3><p>{text}</p>
        </li>
      ))}</ol>
      <Link className="field-btn home-process-action" href="/grocery/contact">Commencer ma demande <FieldIcon name="arrow"/></Link>
    </section>
  );
}
