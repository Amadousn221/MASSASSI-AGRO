export function DistributionChain() {
  return (
    <section className="chain m-section m-soft" aria-labelledby="chain-title">
      <div className="chain-inner container-main">
        <div className="chain-head">
          <p className="m-eyebrow">Notre rôle</p>
          <h2 id="chain-title" className="m-h2">
            Votre fournisseur de fruits et légumes en gros
          </h2>
        </div>

        <div className="chain-text">
          <p className="m-lead chain-lead">
            MASSASSI-AGRO fournit les grossistes, les revendeurs, les restaurants et les hôtels.
            Nous vendons uniquement en gros, par volume, avec un minimum de commande par produit.
            Vous commandez directement sur le site : choisissez vos produits, leur conditionnement
            et le nombre de colis. Nous vérifions la disponibilité chez nos fournisseurs, confirmons
            votre commande, puis vous indiquons le lieu d&apos;enlèvement. Le transport reste à votre charge.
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
