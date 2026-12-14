import { formatNumber } from '@/lib/massassi/format';

/* Repères : bandeau compact en 4 colonnes séparées par des filets. Les chiffres viennent des données produits. */
/* Sans données (fiche produit, pages démo du thème) : repères non chiffrés. */
export function TrustBadges({ productCount, minPrice, maxPrice }: { productCount?: number; minPrice?: number; maxPrice?: number } = {}) {
  const hasData = productCount !== undefined && minPrice !== undefined && maxPrice !== undefined;
  const badges = [
    { title: hasData ? `${productCount} produits en gros` : 'Vente en gros', description: 'Légumes, fruits, céréales, miel et huiles' },
    { title: hasData ? `${formatNumber(minPrice!)} à ${formatNumber(maxPrice!)} FCFA` : 'Prix en FCFA', description: 'Prix affichés par sac, carton, caisse ou bouteille' },
    { title: 'Un seul devis', description: 'Pour tous les produits de votre liste' },
    { title: 'Réservé aux professionnels', description: 'Enlèvement et transport à la charge de l’acheteur' },
  ];

  return (
    <section className="tb-section m-section m-white" aria-label="Repères">
      <div className="container-main">
        <ul className="tb-grid">
          {badges.map(({ title, description }) => (
            <li key={title} className="tb-item">
              <p className="tb-title">{title}</p>
              <p className="tb-desc">{description}</p>
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        .tb-section { padding-block: 0; border-bottom: 1px solid var(--m-line); }
        .tb-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
        .tb-item { display: flex; flex-direction: column; gap: 4px; padding: 24px; border-left: 1px solid var(--m-line); }
        .tb-item:first-child { border-left: 0; padding-left: 0; }
        .tb-item:last-child { padding-right: 0; }
        .tb-title { margin: 0; font-size: 18px; font-weight: 600; line-height: 1.3; color: var(--m-ink); font-variant-numeric: tabular-nums; }
        .tb-desc { margin: 0; font-size: var(--m-fs-small); line-height: 1.45; color: var(--m-ink-2); }

        @media (max-width: 991px) {
          .tb-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .tb-item { padding: 20px; border-top: 1px solid var(--m-line); }
          .tb-item:nth-child(-n+2) { border-top: 0; }
          .tb-item:nth-child(odd) { border-left: 0; padding-left: 0; }
          .tb-item:nth-child(even) { padding-right: 0; }
        }
        @media (max-width: 479px) {
          .tb-grid { grid-template-columns: 1fr; }
          .tb-item, .tb-item:nth-child(even) { padding: 16px 0; border-left: 0; }
          .tb-item:nth-child(2) { border-top: 1px solid var(--m-line); }
          .tb-title { font-size: 16px; }
        }
      `}</style>
    </section>
  );
}
