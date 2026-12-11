import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
export function GroceryProfessionalCTA() {
  return (
    <section className="gpc-section">
      <div className="field-wrap">
        <div>
          <h2>Préparons votre prochaine commande</h2>
          <p>Vous recherchez des fruits et légumes en gros pour votre activité ? Envoyez-nous votre liste de produits et les quantités souhaitées.</p>
          <p>Nous étudierons votre demande et reviendrons vers vous avec les disponibilités et les conditions de commande.</p>
          <p className="home-note">Le canal de contact est en préparation : vous pouvez enregistrer votre brouillon, sans envoi.</p>
        </div>
        <div>
          <Link className="field-btn" href="/grocery/contact">
            Demander un devis <FieldIcon name="arrow" />
          </Link>
          <Link className="field-link" href="/grocery/contact">
            Nous contacter
          </Link>
        </div>
      </div>
    </section>
  );
}
