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
          Réunir plusieurs demandes permet de négocier sur un volume plus important, tout en gardant une
          quantité adaptée à chaque commerce.
        </p>
        <ul>
          <li>Comparer les prix à conditionnement équivalent.</li>
          <li>Préciser les critères de qualité avant l’achat.</li>
          <li>Étudier les petits volumes selon les offres disponibles.</li>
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
