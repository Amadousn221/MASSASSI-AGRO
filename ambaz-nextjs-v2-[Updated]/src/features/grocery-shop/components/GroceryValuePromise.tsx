import { EditorialDiagram } from './EditorialDiagram';
import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
const network = [
  ['depot', 'Grossistes revendeurs'],
  ['shop', 'Détaillants'],
  ['kitchen', 'Restaurants et hôtels'],
] as const;
export function GroceryValuePromise() {
  return (
    <section className="gvp-section field-wrap field-split">
      <div className="home-copy">
        <p className="field-label">Nos engagements</p>
        <h2>Des conditions claires pour vos achats en gros</h2>
        <p>Une commande professionnelle commence par des informations précises. Notre rôle est de vous permettre de prendre votre décision en connaissant les produits proposés, les quantités disponibles et les conditions de votre achat.</p>
        <p>Nous prenons le temps d’étudier votre demande et de vous communiquer une proposition avant confirmation. Plusieurs produits peuvent être réunis dans une même commande, selon les disponibilités et le minimum applicable.</p>
        <ul className="field-benefits">
          <li><strong>Une proposition claire :</strong> produits, quantités, conditionnements et prix vous sont communiqués avant validation.</li>
          <li><strong>Une commande adaptée à votre demande :</strong> vous pouvez associer plusieurs produits dans une même commande.</li>
          <li><strong>Un interlocuteur identifié :</strong> MASSASSI-AGRO vous accompagne dans les échanges relatifs à votre achat.</li>
          <li><strong>Des modalités précisées à l’avance :</strong> paiement, lieu de mise à disposition et conditions d’enlèvement sont convenus avant confirmation.</li>
        </ul>
        <p>L’enlèvement et le transport restent organisés et pris en charge par le client.</p>
        <Link className="field-btn" href="/grocery/conditions-commande">Demander les conditions de commande <FieldIcon name="arrow"/></Link>
      </div>
      <EditorialDiagram kind="commitments"><figure className="field-network home-network" aria-label="MASSASSI-AGRO et ses trois catégories de clients professionnels">
        <strong>MASSASSI-AGRO</strong>
        <svg viewBox="0 0 500 320" preserveAspectRatio="none" aria-hidden="true"><path d="M250 160V45M250 160 390 256M250 160 110 256"/></svg>
        {network.map(([icon,label]) => <div key={label}><FieldIcon name={icon}/>{label}</div>)}
      </figure></EditorialDiagram>
    </section>
  );
}
