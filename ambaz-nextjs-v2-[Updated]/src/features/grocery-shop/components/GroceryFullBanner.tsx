import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
export const profiles = [
  ['depot', 'Grossistes revendeurs', 'Préparez vos achats en volume pour approvisionner vos propres clients. Transmettez-nous votre liste de produits et les quantités souhaitées pour recevoir une proposition.', 'professionnels#gros'],
  ['shop', 'Détaillants et commerçants', 'Constituez une commande pour votre commerce en regroupant plusieurs produits selon vos besoins et les conditions de commande applicables.', 'professionnels#commerce'],
  ['kitchen', 'Restaurants et hôtels', 'Identifiez les fruits et légumes nécessaires à votre établissement et consultez-nous pour connaître les produits, les quantités et les conditionnements disponibles.', 'restauration'],
] as const;
export function GroceryFullBanner() {
  return (
    <section className="field-offer">
      <div className="field-wrap field-split">
        <div>
          <p className="field-label">Pour qui ?</p>
          <h2>Des commandes pensées pour les professionnels</h2>
          <p>Chaque activité a ses propres besoins. Que vous achetiez pour revendre ou pour approvisionner votre établissement, MASSASSI-AGRO vous aide à préparer votre commande en fonction des produits et des volumes recherchés.</p>
          <Link className="field-link" href="/grocery/contact">Préparer ma demande <FieldIcon name="arrow"/></Link>
        </div>
        <div>
          {profiles.map(([icon, title, text, path]) => (
            <Link key={title} href={'/grocery/' + path} className="field-profile">
              <FieldIcon name={icon}/><div><h3>{title}</h3><p>{text}</p></div><FieldIcon name="arrow"/>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
