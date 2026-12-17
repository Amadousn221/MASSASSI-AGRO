import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/shared/LegalPage';
import { siteContact } from '@/data/siteContact';

export const metadata: Metadata = {
  title: 'Conditions d’utilisation',
  description: 'Conditions d’utilisation du site et fonctionnement des commandes professionnelles MASSASSI-AGRO au Sénégal.',
  alternates: { canonical: '/pages/terms-of-service', languages: { 'fr-SN': '/pages/terms-of-service', en: '/en/terms' } },
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Informations du site" title="Conditions d’utilisation" intro="Le site MASSASSI-AGRO présente des produits agricoles destinés aux achats en gros des professionnels au Sénégal." numbered>
      <section>
        <h2>À qui s’adresse le site ?</h2>
        <p>Le catalogue s’adresse notamment aux fournisseurs, grossistes, commerces, restaurants et hôtels. La vente se fait par conditionnement et selon un minimum de commande propre à chaque produit. Le site ne propose pas de vente au détail.</p>
      </section>
      <section>
        <h2>Produits et prix</h2>
        <p>Les prix sont affichés en francs CFA (FCFA), par sac, carton, caisse ou autre conditionnement indiqué sur la fiche produit. Ils sont mis à jour régulièrement. Les produits, les conditionnements et les disponibilités peuvent évoluer.</p>
      </section>
      <section>
        <h2>Commande et confirmation</h2>
        <p>Vous pouvez choisir vos produits et transmettre votre commande depuis le site. MASSASSI-AGRO la reçoit, vérifie les disponibilités et vous communique sa validation. Les quantités effectivement retenues, le lieu de remise et les modalités de règlement sont précisés lors de cette confirmation.</p>
      </section>
      <section>
        <h2>Remise et transport</h2>
        <p>La remise des produits a lieu à l’endroit convenu lors de la confirmation. L’acheteur organise et finance le transport, sauf accord différent confirmé pour sa commande.</p>
      </section>
      <section>
        <h2>Réclamations</h2>
        <p>Si les produits remis ne correspondent pas à la commande confirmée ou présentent un problème, signalez-le dès que possible par téléphone ou par e-mail, avec la référence de commande et les éléments utiles. Les demandes sont examinées selon les conditions convenues et les règles applicables. Consultez notre <Link href="/pages/refund-policy">page Réclamations et remboursements</Link>.</p>
      </section>
      <section>
        <h2>Utilisation des contenus</h2>
        <p>Les textes, visuels et éléments de présentation du site sont destinés à la consultation des offres de MASSASSI-AGRO. Toute réutilisation commerciale nécessite notre accord préalable.</p>
      </section>
      <section>
        <h2>Informations transmises</h2>
        <p>Pour que nous puissions traiter votre commande, renseignez des coordonnées permettant de vous joindre et des quantités correspondant à votre besoin. Vous pouvez nous signaler une erreur dans une demande déjà envoyée en nous contactant rapidement. La liste de produits préparée dans votre navigateur ne constitue pas à elle seule une commande confirmée.</p>
      </section>
      <section>
        <h2>Évolution du site</h2>
        <p>Nous pouvons modifier les fiches produits, les prix et les informations du site lorsque notre offre évolue. La version des conditions affichée sur cette page s’applique à l’utilisation du site au moment de la consultation. Pour une commande déjà validée, les conditions convenues lors de sa confirmation servent de référence.</p>
      </section>
      <section>
        <h2>Nous contacter</h2>
        <p>Pour une question sur le site ou une commande, écrivez à <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a> ou appelez le <a href={`tel:${siteContact.phoneHref}`}>{siteContact.phone}</a> ou le <a href={`tel:${siteContact.phoneAltHref}`}>{siteContact.phoneAlt}</a>.</p>
      </section>
    </LegalPage>
  );
}
