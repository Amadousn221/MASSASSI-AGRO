import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
export function GroceryIntroduction() {
  return (
    <section className="massassi-intro field-wrap field-split">
      <div>
        <p className="field-label">Notre rôle</p>
        <h2>Du fournisseur à votre point de vente</h2>
        <p>
          MASSASSI-AGRO rapproche les fournisseurs agricoles des grossistes, commerçants, restaurants et hôtels. Nous regroupons les besoins pour rechercher des conditions d’approvisionnement avantageuses.
        </p>
        <ul className="field-benefits">
          <li>Des achats centralisés pour simplifier vos démarches.</li>
          <li>Des quantités adaptées à votre activité.</li>
          <li>Une distribution organisée par secteur.</li>
        </ul>
        <Link className="field-btn" href="/grocery/about">
          Qui sommes-nous ? <FieldIcon name="arrow" />
        </Link>
      </div>
      <figure
        className="supply-chain"
        aria-label="Les fournisseurs confient leurs offres à MASSASSI-AGRO qui regroupe les demandes des acheteurs"
      >
        {(
          [
            ['farm', 'Fournisseurs', 'Offres et récoltes'],
            ['basket', 'MASSASSI-AGRO', 'Achats groupés'],
            ['shop', 'Acheteurs', 'Réception par secteur'],
          ] as const
        ).map(([icon, name, detail]) => (
          <div key={name}>
            <FieldIcon name={icon} />
            <strong>{name}</strong>
            <span>{detail}</span>
          </div>
        ))}
      </figure>
    </section>
  );
}
