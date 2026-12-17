import type { Metadata } from 'next';
import { LegalPage } from '@/components/shared/LegalPage';
import { siteContact } from '@/data/siteContact';

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  description: 'Comment MASSASSI-AGRO utilise les informations transmises lors d’une commande ou d’une prise de contact.',
  alternates: { canonical: '/pages/privacy-policy', languages: { 'fr-SN': '/pages/privacy-policy', en: '/en/privacy' } },
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Vos données" title="Politique de confidentialité" intro="Cette page explique quelles informations sont utilisées quand vous consultez le site ou transmettez une commande à MASSASSI-AGRO." numbered>
      <section>
        <h2>Informations recueillies</h2>
        <p>Lors d’une commande, vous pouvez nous transmettre votre nom, le nom de votre entreprise, votre téléphone, votre adresse e-mail, votre activité, les produits et quantités demandés ainsi que votre message. Des données techniques nécessaires au fonctionnement et à la sécurité du site, comme l’adresse IP, peuvent aussi être traitées.</p>
      </section>
      <section>
        <h2>À quoi servent ces informations ?</h2>
        <ul>
          <li>Recevoir votre commande, vérifier les disponibilités et vous répondre.</li>
          <li>Organiser la confirmation et le suivi de votre demande.</li>
          <li>Protéger le formulaire contre les envois abusifs et assurer le fonctionnement du site.</li>
          <li>Respecter les obligations applicables à notre activité.</li>
        </ul>
      </section>
      <section>
        <h2>Liste de commande enregistrée dans votre navigateur</h2>
        <p>La liste de produits que vous préparez est conservée localement dans votre navigateur pour vous permettre de retrouver votre sélection. Vous pouvez la vider depuis l’interface ou supprimer les données du site dans les réglages de votre navigateur. Les informations envoyées avec le formulaire sont transmises séparément.</p>
      </section>
      <section>
        <h2>Destinataires et conservation</h2>
        <p>Les informations de commande sont destinées aux personnes qui traitent votre demande chez MASSASSI-AGRO. Le site utilise des prestataires techniques pour l’hébergement et l’envoi des messages. Les données sont conservées pendant la durée utile au traitement des commandes et au respect des obligations applicables. Aucun délai unique ne s’applique à toutes les catégories de données.</p>
      </section>
      <section>
        <h2>Protection et accès</h2>
        <p>L’accès aux informations de commande est réservé aux personnes qui en ont besoin pour répondre à votre demande. Nous utilisons les moyens techniques du site et de ses prestataires pour limiter les accès non autorisés et les usages abusifs du formulaire.</p>
      </section>
      <section>
        <h2>Vos demandes concernant vos données</h2>
        <p>Vous pouvez nous contacter pour demander l’accès, la rectification ou la suppression des informations vous concernant, ou pour vous opposer à certains traitements dans les conditions prévues par la loi sénégalaise. Écrivez à <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a> en précisant votre demande. Vous pouvez aussi contacter la Commission de Protection des Données Personnelles (CDP).</p>
      </section>
      <section>
        <h2>Cadre applicable</h2>
        <p>La protection des données personnelles au Sénégal est notamment encadrée par la <a href="https://www.archives.sn/docs/codes/loi-protection-donnees-a-caractere-personnel" target="_blank" rel="noopener noreferrer">loi n° 2008-12 du 25 janvier 2008</a>.</p>
      </section>
      <section>
        <h2>Mise à jour de cette page</h2>
        <p>Nous pouvons adapter cette politique si les formulaires, les outils techniques ou notre façon de traiter les demandes changent. La version disponible ici est celle à consulter pour connaître les pratiques décrites au moment de votre visite.</p>
      </section>
    </LegalPage>
  );
}
