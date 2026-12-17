import { Package, Boxes, MousePointerClick, MapPin } from 'lucide-react';

/* Réassurance : bandeau compact en 4 colonnes, un seul jeu d'icônes (Lucide, 24 px, trait 1,5, couleur du texte secondaire).
   Les props sont acceptées pour compatibilité mais non utilisées. */
const badges = [
  { Icon: Package, title: 'Vente en gros', description: 'Par volume, minimum par commande' },
  { Icon: Boxes, title: 'Vente par conditionnement', description: 'Sacs, cartons et caisses selon le produit' },
  { Icon: MousePointerClick, title: 'Commande en ligne', description: 'Produits et quantités au choix' },
  { Icon: MapPin, title: 'Livraison sur place', description: 'Livré au lieu convenu' },
];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function TrustBadges(_props: { productCount?: number; minPrice?: number; maxPrice?: number } = {}) {
  return (
    <section className="tb-section m-section" aria-label="Nos engagements">
      <div className="container-main">
        <ul className="tb-grid">
          {badges.map(({ Icon, title, description }) => (
            <li key={title} className="tb-item">
              <Icon className="tb-icon" size={24} strokeWidth={1.5} aria-hidden="true" />
              <div className="tb-text">
                <p className="tb-title">{title}</p>
                <p className="tb-desc">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        .tb-section { padding-block: 0; background: #fff; border-block: 1px solid var(--m-line); }
        .tb-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
        .tb-item { display: flex; align-items: center; text-align: left; gap: 14px; padding: 20px 24px; border-left: 1px solid var(--m-line); }
        .tb-item:first-child { border-left: 0; }
        .tb-icon { flex: none; width: 24px; height: 24px; color: var(--m-ink); }
        .tb-text { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; }
        .tb-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 1.3; color: var(--m-ink); }
        .tb-desc { margin: 0; font-size: 12px; line-height: 1.4; color: var(--m-ink-2); }

        @media (max-width: 991px) {
          .tb-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .tb-item { padding: 18px; border-top: 1px solid var(--m-line); }
          .tb-item:nth-child(-n+2) { border-top: 0; }
          .tb-item:nth-child(odd) { border-left: 0; }
        }
        @media (max-width: 599px) {
          .tb-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .tb-item, .tb-item:nth-child(odd), .tb-item:nth-child(-n+2) { flex-direction: column; align-items: center; justify-content: flex-start; gap: 7px; min-width: 0; padding: 14px 3px; border-top: 0; border-left: 1px solid var(--m-line); text-align: center; }
          .tb-item:first-child { border-left: 0; }
          .tb-icon { width: 23px; height: 23px; }
          .tb-text { align-items: center; }
          .tb-title { font-size: 10.5px; line-height: 1.25; overflow-wrap: anywhere; }
          .tb-desc { display: none; }
        }
      `}</style>
    </section>
  );
}
