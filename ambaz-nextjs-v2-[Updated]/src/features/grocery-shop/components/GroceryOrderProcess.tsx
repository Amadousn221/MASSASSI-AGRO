import { FieldIcon } from './FieldIcon';
const steps = [
  ['basket', 'Choisir les produits', 'Notez les références, les quantités et les formats souhaités.'],
  [
    'list',
    'Transmettre la demande',
    'À l’ouverture du service, indiquez votre secteur et la date souhaitée.',
  ],
  [
    'box',
    'Organiser les achats',
    'L’équipe vérifie les disponibilités et les tarifs avant de regrouper les achats.',
  ],
  [
    'truck',
    'Recevoir les produits',
    'Vérifiez les quantités à la réception, au lieu et au créneau convenus.',
  ],
] as const;
export function GroceryOrderProcess() {
  return (
    <section id="commande" className="field-wrap field-process" aria-labelledby="order-title">
      <p className="field-label">Le parcours prévu</p>
      <h2 id="order-title">De votre demande à la livraison</h2>
      <ol>
        {steps.map(([icon, title, text], i) => (
          <li key={title} className="gop-step">
            <div>
              <FieldIcon name={icon} />
              <span>0{i + 1}</span>
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
