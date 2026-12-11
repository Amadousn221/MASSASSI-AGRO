import { FieldIcon } from './FieldIcon';
const items = [
  ['leaf', 'Qualité des produits', 'Selon vos critères de sélection'],
  ['scale', 'Prix compétitifs', 'Grâce aux volumes regroupés'],
  ['box', 'Achats adaptés', 'Du détail aux achats en gros'],
  ['truck', 'Livraisons organisées', 'Par secteur, sur accord préalable'],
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
