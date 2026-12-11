import Link from 'next/link';
import { FieldIcon } from './FieldIcon';
export function GroceryProfessionalCTA() {
  return (
    <section className="gpc-section">
      <div className="field-wrap">
        <div>
          <h2>Préparez votre prochain achat</h2>
          <p>
            Repérez les produits et notez vos besoins. L’envoi des demandes reste fermé pendant la
            préparation du service.
          </p>
        </div>
        <div>
          <Link className="field-btn" href="/grocery/contact">
            Préparer ma demande <FieldIcon name="arrow" />
          </Link>
          <Link className="field-link" href="/grocery/partners">
            Proposer mes produits
          </Link>
        </div>
      </div>
    </section>
  );
}
