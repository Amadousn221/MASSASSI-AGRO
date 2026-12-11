import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
export const profiles = [
  [
    'farm',
    'Fournisseurs',
    'Présentez vos récoltes, vos lots et vos périodes de disponibilité.',
    'partners',
  ],
  [
    'depot',
    'Grands acheteurs',
    'Précisez les volumes à répartir entre vos sites.',
    'professionnels#volumes',
  ],
  [
    'box',
    'Grossistes et distributeurs',
    'Planifiez le réassort selon les sorties de votre dépôt.',
    'professionnels#gros',
  ],
  [
    'shop',
    'Revendeurs et détaillants',
    'Rapprochez vos besoins de ceux des commerces voisins.',
    'professionnels#commerce',
  ],
  [
    'kitchen',
    'Restaurants et hôtels',
    'Adaptez les formats et les quantités à vos services.',
    'restauration',
  ],
] as const;
export function GroceryFullBanner() {
  return (
    <section className="field-offer">
      <div className="field-wrap field-split">
        <div>
          <p className="field-label">Notre offre</p>
          <h2>Quels sont vos besoins&nbsp;?</h2>
          <p>
            Selon votre métier, préparez une demande d’achat ou proposez vos produits à la distribution.
          </p>
          <Link className="field-link" href="/grocery/about#offres">
            Découvrir notre offre <FieldIcon name="arrow" />
          </Link>
        </div>
        <div>
          {profiles.map(([icon, title, text, path]) => (
            <Link key={title} href={'/grocery/' + path} className="field-profile">
              <FieldIcon name={icon} />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <FieldIcon name="arrow" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
