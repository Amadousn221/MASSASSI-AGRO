import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/shared/LegalPage';
import { siteContact } from '@/data/siteContact';

export const metadata: Metadata = {
  title: 'Contact à Dakar',
  description: 'Contactez MASSASSI-AGRO à Dakar pour une question sur les fruits et légumes en gros, un conditionnement ou une commande professionnelle.',
  alternates: { canonical: '/pages/contact', languages: { 'fr-SN': '/pages/contact', en: '/en/contact' } },
};

export default function ContactPage() {
  return (
    <LegalPage eyebrow="Contact" title="Parlons de votre besoin" intro="Une question sur un produit, un conditionnement ou une commande ? Contactez directement MASSASSI-AGRO.">
      <section>
        <h2>Par téléphone</h2>
        <p><a href={`tel:${siteContact.phoneHref}`}>{siteContact.phone}</a></p>
        <p><a href={`tel:${siteContact.phoneAltHref}`}>{siteContact.phoneAlt}</a></p>
      </section>
      <section>
        <h2>Par e-mail</h2>
        <p><a href={`mailto:${siteContact.email}`}>{siteContact.email}</a></p>
        <p>Pour une commande en cours, indiquez sa référence et les produits concernés.</p>
      </section>
      <section>
        <h2>Passer commande</h2>
        <p>Consultez les <Link href="/shop">produits et leurs prix</Link>, puis transmettez votre commande depuis le site. Nous vérifions les disponibilités avant de la valider.</p>
      </section>
    </LegalPage>
  );
}
