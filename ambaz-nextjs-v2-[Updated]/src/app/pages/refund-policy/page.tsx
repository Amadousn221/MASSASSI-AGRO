import type { Metadata } from 'next';
import { LegalPage } from '@/components/shared/LegalPage';
import { siteContact } from '@/data/siteContact';

export const metadata: Metadata = {
  title: 'Réclamations et remboursements',
  description: 'Comment signaler un écart ou un problème sur une commande MASSASSI-AGRO et demander son examen.',
  alternates: { canonical: '/pages/refund-policy', languages: { 'fr-SN': '/pages/refund-policy', en: '/en/refunds' } },
  robots: { index: false, follow: true },
};

export default function RefundPage() {
  return (
    <LegalPage eyebrow="Après la commande" title="Réclamations et remboursements" intro="Nos produits sont vendus en gros à des professionnels. Voici comment nous signaler un problème sur une commande confirmée." numbered>
      <section>
        <h2>Avant la remise des produits</h2>
        <p>Si vous souhaitez modifier ou annuler une commande, contactez-nous dès que possible. Nous vérifierons son état de préparation et les conditions déjà convenues avec vous.</p>
      </section>
      <section>
        <h2>À la remise</h2>
        <p>Vérifiez les produits et les quantités au lieu de remise convenu. En cas d’écart, de produit incorrect ou de problème visible, signalez-le immédiatement à votre interlocuteur et conservez les éléments utiles, notamment les photos et la référence de commande.</p>
      </section>
      <section>
        <h2>Faire une réclamation</h2>
        <p>Écrivez à <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a> ou appelez le <a href={`tel:${siteContact.phoneHref}`}>{siteContact.phone}</a> ou le <a href={`tel:${siteContact.phoneAltHref}`}>{siteContact.phoneAlt}</a>. Indiquez la référence de commande, les produits concernés, les quantités et le problème constaté. Nous examinerons votre demande et vous répondrons avec la solution applicable : correction, remplacement, avoir ou remboursement selon la situation et les conditions convenues.</p>
      </section>
      <section>
        <h2>Produits frais et conservation</h2>
        <p>Les fruits et légumes sont sensibles au temps, à la chaleur et aux conditions de transport. Pour nous permettre d’examiner un problème de qualité, prévenez-nous dès sa constatation et conservez, si possible, les produits concernés dans des conditions adaptées. Des photos prises à la remise et les informations sur le transport peuvent aider à comprendre la situation.</p>
      </section>
      <section>
        <h2>Examen et solution</h2>
        <p>Nous comparons votre signalement à la commande validée et aux éléments disponibles lors de la remise. Si un écart est confirmé, nous convenons avec vous de la suite adaptée au produit et au problème constaté. Aucun retour physique ne doit être organisé sans avoir échangé avec notre équipe sur le lieu et les modalités de reprise.</p>
      </section>
      <section>
        <h2>Règlement et transport</h2>
        <p>Le site ne prélève pas de paiement en ligne. Les modalités de règlement sont précisées lors de la validation de la commande. Le transport est organisé et payé par l’acheteur, sauf accord différent confirmé pour sa commande. Une demande concernant les frais de transport est examinée au regard de cet accord et de la cause du problème.</p>
      </section>
    </LegalPage>
  );
}
