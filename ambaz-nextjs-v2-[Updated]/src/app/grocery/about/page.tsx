import { profiles } from '@/features/grocery-shop/components/GroceryFullBanner';
import { FieldIcon } from '@/features/grocery-shop/components/FieldIcon';
import Link from 'next/link';
export const metadata = {
  title: 'Qui sommes-nous ?',
  description:
    'Le rôle de MASSASSI-AGRO dans la distribution de produits agricoles et les achats en gros au Sénégal.',
};
export default function About() {
  return (
    <article className="field guide">
      <header>
        <div className="field-wrap">
          <p className="field-label">Qui sommes-nous ?</p>
          <h1>La distribution agricole au Sénégal</h1>
          <p>
            MASSASSI-AGRO rapproche les fournisseurs agricoles des professionnels qui achètent pour
            revendre, cuisiner ou approvisionner plusieurs sites.
          </p>
        </div>
      </header>
      <div id="fonctionnement">
        <section className="field-wrap field-split massassi-intro">
          <h2>Un point de contact pour plusieurs fournisseurs</h2>
          <p>
            Plutôt que de multiplier les déplacements, vous préparez une seule liste. MASSASSI-AGRO
            recherche les produits auprès de fournisseurs grossistes et vous communique une proposition.
          </p>
        </section>
      </div>
      <section id="offres" className="field-wrap field-split about-links">
        <div>
          <h2>Une offre pour chaque professionnel</h2>
          <p>
            Consultez les informations à réunir pour que le format, le volume et la fréquence d’achat
            correspondent à votre activité.
          </p>
        </div>
        <div>
          {profiles.map(([name, label, , href]) => (
            <Link className="field-profile" key={name} href={'/grocery/' + href}>
              <FieldIcon name={name} />
              <h3>{label}</h3>
              <FieldIcon name="arrow" />
            </Link>
          ))}
        </div>
      </section>
      <section className="gpc-section">
        <div className="field-wrap">
          <div>
            <h2>Plusieurs produits, une seule commande</h2>
            <p>
              Une même commande peut réunir plusieurs produits selon les disponibilités et les conditions applicables. Après accord et paiement selon les modalités convenues, MASSASSI-AGRO s’approvisionne. Le client organise et paie l’enlèvement et le transport.
            </p>
          </div>
          <Link className="field-btn" href="/grocery/livraison">
            Enlèvement et transport
          </Link>
        </div>
      </section>
    </article>
  );
}
