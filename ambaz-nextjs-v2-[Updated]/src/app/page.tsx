import type { Metadata } from 'next';
import { pageMeta, siteUrl } from '@/lib/massassi/seo';
import HomeOfficielle from './accueil-officielle/page';

export const metadata: Metadata = pageMeta('Fruits et légumes en gros à Dakar', 'Fournisseur de fruits et légumes en gros au Sénégal pour grossistes, commerces, restaurants et hôtels. Oignons, pommes de terre, agrumes et autres produits par conditionnement.', '/', '/en');

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
        { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'MASSASSI-AGRO', url: siteUrl, logo: `${siteUrl}/icon.png`, email: 'contact@massassiagro.com', telephone: ['+221779006282', '+221776082509'], address: { '@type': 'PostalAddress', streetAddress: 'G 49, rond-point Scat Urbam', addressLocality: 'Dakar', addressCountry: 'SN' }, areaServed: { '@type': 'Country', name: 'Sénégal' } },
        { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'MASSASSI-AGRO', url: siteUrl, inLanguage: ['fr-SN', 'en'] },
      ] }) }} />
      <HomeOfficielle />
    </>
  );
}
