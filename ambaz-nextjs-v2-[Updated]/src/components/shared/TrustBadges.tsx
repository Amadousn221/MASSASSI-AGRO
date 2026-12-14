import { Package, MousePointerClick, ClipboardCheck, MapPin } from 'lucide-react';

/* Réassurance : bandeau compact en 4 colonnes, un seul jeu d'icônes (Lucide, 24 px, trait 1,5, couleur du texte secondaire).
   Les props sont acceptées pour compatibilité mais non utilisées. */
const badges = [
  { Icon: Package, title: 'Vente en gros', description: 'Par volume, avec un minimum de commande par produit' },
  { Icon: MousePointerClick, title: 'Commande en ligne', description: 'Produits, conditionnements et quantités choisis sur le site' },
  { Icon: ClipboardCheck, title: 'Disponibilité vérifiée', description: 'Auprès de nos fournisseurs pour chaque commande' },
  { Icon: MapPin, title: 'Enlèvement par l’acheteur', description: 'Transport organisé et payé par vous, lieu indiqué à la confirmation' },
];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function TrustBadges(_props: { productCount?: number; minPrice?: number; maxPrice?: number } = {}) {
  return (
    <section className="tb-section m-section m-white" aria-label="Nos engagements">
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
        .tb-section { padding-block: 0; border-bottom: 1px solid var(--m-line); }
        .tb-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
        .tb-item { display: flex; align-items: flex-start; gap: 12px; padding: 24px; border-left: 1px solid var(--m-line); }
        .tb-item:first-child { border-left: 0; padding-left: 0; }
        .tb-item:last-child { padding-right: 0; }
        .tb-icon { flex: none; width: 24px; height: 24px; color: var(--m-ink-2); }
        .tb-text { padding-top: 1px; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .tb-title { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.3; color: var(--m-ink); }
        .tb-desc { margin: 0; font-size: var(--m-fs-small); line-height: 1.45; color: var(--m-ink-2); }

        @media (max-width: 991px) {
          .tb-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .tb-item { padding: 20px; border-top: 1px solid var(--m-line); }
          .tb-item:nth-child(-n+2) { border-top: 0; }
          .tb-item:nth-child(odd) { border-left: 0; padding-left: 0; }
          .tb-item:nth-child(even) { padding-right: 0; }
        }
        @media (max-width: 599px) {
          .tb-item { flex-direction: column; align-items: flex-start; gap: 12px; }
          .tb-title { font-size: 15px; }
        }
      `}</style>
    </section>
  );
}
