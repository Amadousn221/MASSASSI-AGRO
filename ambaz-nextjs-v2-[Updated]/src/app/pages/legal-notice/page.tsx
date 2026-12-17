import type { Metadata } from 'next';
import { LegalPage } from '@/components/shared/LegalPage';
import { siteContact } from '@/data/siteContact';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: 'Identification et coordonnées de MASSASSI-AGRO, fournisseur de produits agricoles en gros au Sénégal.',
  alternates: { canonical: '/pages/legal-notice', languages: { 'fr-SN': '/pages/legal-notice', en: '/en/legal' } },
  robots: { index: false, follow: true },
};

export default function LegalNoticePage() {
  return (
    <LegalPage eyebrow="Informations légales" title="Mentions légales" intro="Informations d’identification du site MASSASSI-AGRO.">
      <section>
        <h2>Éditeur du site</h2>
        <p>Nom commercial : MASSASSI-AGRO</p>
        <p>NINEA : 011990604 1R1</p>
        <p>RCCM : SN DKR 2025 A 10391</p>
        <p>Adresse professionnelle : G 49, rond-point Scat Urbam, Dakar, Sénégal.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>E-mail : <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a></p>
        <p>Téléphone : <a href={`tel:${siteContact.phoneHref}`}>{siteContact.phone}</a></p>
        <p>Autre numéro : <a href={`tel:${siteContact.phoneAltHref}`}>{siteContact.phoneAlt}</a></p>
      </section>
      <section>
        <h2>Hébergement</h2>
        <p>Ce site est hébergé sur la plateforme Vercel.</p>
      </section>
    </LegalPage>
  );
}
