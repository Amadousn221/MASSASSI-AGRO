export function DistributionChain() {
  return (
    <section className="chain m-section m-soft" aria-labelledby="chain-title">
      <div className="chain-inner container-main">
        <div className="chain-head">
          <p className="m-eyebrow">Notre rôle</p>
          <h2 id="chain-title" className="m-h2">
            Fruits et légumes en gros pour les professionnels
          </h2>
        </div>

        <div className="chain-text">
          <p className="m-lead chain-lead">
            MASSASSI-AGRO fournit des fruits et légumes en gros aux fournisseurs, grossistes,
            commerces, restaurants et hôtels au Sénégal. Nous vendons par sac, carton ou caisse,
            avec une quantité minimale selon le produit. Les prix sont affichés sur le site.
            Vous passez commande, puis nous vérifions les disponibilités et la validons.
          </p>
        </div>
      </div>

      <style>{`
        .chain-inner { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 64px; align-items: start; }
        .chain-head .m-h2 { margin-top: 12px; }
        .chain-lead { margin: 0; max-width: 62ch; }

        @media (max-width: 1023px) {
          .chain-inner { grid-template-columns: 1fr; gap: 24px; }
        }
      `}</style>
    </section>
  );
}
