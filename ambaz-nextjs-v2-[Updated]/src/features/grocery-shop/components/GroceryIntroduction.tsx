import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
export function GroceryIntroduction() {
  return (
    <section className="massassi-intro field-wrap field-split">
      <div>
        <p className="field-label">Notre rôle</p>
        <h2>Du fournisseur à votre point de vente</h2>
        <p>
          Un grossiste achète par lots. Un restaurant ajuste ses achats au menu. Pour réunir ces besoins,
          MASSASSI-AGRO regroupe les demandes et recherche des conditions d’achat adaptées auprès des
          fournisseurs agricoles.
        </p>
        <Link className="field-link" href="/grocery/about">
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
