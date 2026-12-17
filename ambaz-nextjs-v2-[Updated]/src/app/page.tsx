import type { Metadata } from 'next';
import '@/features/home/massassi/home.css';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import productsData from '@/data/products.json';
import type { Product } from '@/types/product';
import { HeroSlider } from '@/features/home/components/HeroSlider';
import { TrustBadges } from '@/components/shared/TrustBadges';
import { FeaturedCollection } from '@/features/home/components/FeaturedCollection';
import { AudienceSection } from '@/features/home/components/AudienceSection';
import { OrderSteps } from '@/features/home/components/OrderSteps';
import { FaqSection } from '@/features/home/components/FaqSection';
import { pageMeta, siteUrl } from '@/lib/massassi/seo';

export const metadata: Metadata = pageMeta('Fruits et lÃ©gumes en gros Ã  Dakar', 'Fournisseur de fruits et lÃ©gumes en gros au SÃ©nÃ©gal pour grossistes, commerces, restaurants et hÃ´tels. Oignons, pommes de terre, agrumes et autres produits par conditionnement.', '/', '/en');

export default function HomePage() {
  const products = getAgroCatalog();
  const allProducts = productsData as Product[];
  const featuredProducts = products.slice(0, 8).flatMap((p) => {
    const product = allProducts.find((item) => item.id === p.id);
    return product ? [product] : [];
  });
  const prices = products.flatMap((p) => p.variants.map((v) => v.price));

  return (
    <div className="home-sections">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
        { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'MASSASSI-AGRO', url: siteUrl, logo: `${siteUrl}/icon.png`, email: 'contact@massassiagro.com', telephone: ['+221779006282', '+221776082509'], address: { '@type': 'PostalAddress', streetAddress: 'G 49, rond-point Scat Urbam', addressLocality: 'Dakar', addressCountry: 'SN' }, areaServed: { '@type': 'Country', name: 'SÃ©nÃ©gal' } },
        { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'MASSASSI-AGRO', url: siteUrl, inLanguage: ['fr-SN', 'en'] },
      ] }) }} />
      <HeroSlider />
      <TrustBadges productCount={products.length} minPrice={Math.min(...prices)} maxPrice={Math.max(...prices)} />
      <FeaturedCollection products={featuredProducts} />
      <AudienceSection />
      <OrderSteps />
      <FaqSection />
      <style>{`
        .home-sections { padding-bottom: 0; }
        .home-sections > .massassi-hero { margin-top: 0 !important; }
        .home-sections > .tb-section { margin-top: 0; }
        .home-sections > * + * { margin-top: 80px; }
      `}</style>
    </div>
  );
}
