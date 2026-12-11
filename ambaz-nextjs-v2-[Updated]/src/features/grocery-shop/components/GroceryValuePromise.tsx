import { FieldIcon } from './FieldIcon';
const network = [
  ['farm', 'Fournisseurs'],
  ['depot', 'Grossistes'],
  ['shop', 'Commerçants'],
  ['kitchen', 'Restaurants et hôtels'],
  ['person', 'Particuliers'],
] as const;
export function GroceryValuePromise() {
  return (
    <section className="gvp-section field-wrap field-split">
      <div>
        <p className="field-label">Nos engagements</p>
        <h2>Le bon volume pour chaque acheteur</h2>
        <p>
          Du fournisseur au particulier, chaque acheteur a des besoins différents. En mutualisant les commandes, nous cherchons à rendre les produits de qualité plus accessibles et à proposer des prix compétitifs.
        </p>
        <ul className="field-benefits">
          <li>Des prix étudiés en fonction du marché et des volumes.</li>
          <li>Des critères de qualité et des conditions d’achat clairs.</li>
          <li>Des quantités adaptées, selon les offres disponibles.</li>
        </ul>
      </div>
      <figure className="field-network" aria-label="Le réseau de MASSASSI-AGRO">
        <strong>MASSASSI-AGRO</strong>
        <svg viewBox="0 0 500 320" preserveAspectRatio="none" aria-hidden="true">
          <path d="M250 160V40M250 160 425 123M250 160 355 282M250 160 145 282M250 160 75 123" />
        </svg>
        {network.map(([icon, label]) => (
          <div key={label}>
            <FieldIcon name={icon} />
            {label}
          </div>
        ))}
      </figure>
    </section>
  );
}
