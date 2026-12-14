import type { Metadata } from 'next';
import '@/features/home/massassi/home.css';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { HeroSlider } from '@/features/home/components/HeroSlider';
import { TrustBadges } from '@/components/shared/TrustBadges';
import { DistributionChain } from '@/features/home/components/DistributionChain';
import { FeaturedCollection } from '@/features/home/components/FeaturedCollection';
import { AudienceSection } from '@/features/home/components/AudienceSection';
import { OrderSteps } from '@/features/home/components/OrderSteps';
import { FaqSection } from '@/features/home/components/FaqSection';
import { QuoteForm } from '@/features/home/massassi/QuoteForm';

export const metadata: Metadata = {
  title: { absolute: 'MASSASSI-AGRO | Fruits et légumes en gros au Sénégal, prix au sac et au carton' },
  description:
    'Oignons, pommes de terre, agrumes, mil, miel et huiles en gros pour les professionnels du Sénégal. Prix en FCFA par conditionnement, devis confirmé, enlèvement par l’acheteur.',
  alternates: { canonical: '/' },
};

export default function HomePage() {
  const products = getAgroCatalog();
  const prices = products.flatMap((p) => p.variants.map((v) => v.price));

  return (
    <div className="home-sections">
      <HeroSlider />
      <TrustBadges productCount={products.length} minPrice={Math.min(...prices)} maxPrice={Math.max(...prices)} />
      <DistributionChain />
      <FeaturedCollection products={products} />
      <AudienceSection />
      <OrderSteps />
      <FaqSection />
      <div className="hm hm-quote-wrap">
        <QuoteForm products={products} />
      </div>
      <style>{`
        .home-sections { padding-bottom: 0; }
        .home-sections > .tb-section { margin-top: 0; }
        .home-sections > * + * { margin-top: 80px; }
        .home-sections > .hm-quote-wrap { margin-top: 0; }
      `}</style>
    </div>
  );
}
