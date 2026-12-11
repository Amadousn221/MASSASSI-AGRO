import { FieldIcon } from './FieldIcon';
const items = [
  ['leaf', 'Qualité des produits', 'Selon vos critères de sélection'],
  ['scale', 'Prix confirmés', 'Avant validation de la commande'],
  ['box', 'Achats adaptés', 'Plusieurs produits par demande'],
  ['truck', 'Enlèvement par le client', 'Transport à sa charge'],
] as const;
export function GroceryFeatures() {
  return (
    <section className="gf-section" aria-label="Nos engagements professionnels">
      <div className="field-wrap">
        {items.map(([icon, title, text]) => (
          <div key={title} className="gf-item">
            <FieldIcon name={icon} />
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
