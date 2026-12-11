import type { Metadata } from 'next';
import dynamic from 'next/dynamic';

import { SupplyHero } from '@/features/grocery-shop/components/SupplyHero';
import { GroceryIntroduction } from '@/features/grocery-shop/components/GroceryIntroduction';
import { GroceryValuePromise } from '@/features/grocery-shop/components/GroceryValuePromise';
import { GroceryProfessionalCTA } from '@/features/grocery-shop/components/GroceryProfessionalCTA';
import { GroceryOrderProcess } from '@/features/grocery-shop/components/GroceryOrderProcess';
const GroceryFeaturedProducts = dynamic(() =>
  import('@/features/grocery-shop/components/GroceryFeaturedProducts').then((m) => ({
    default: m.GroceryFeaturedProducts,
  })),
);
const GroceryFeatures = dynamic(() =>
  import('@/features/grocery-shop/components/GroceryFeatures').then((m) => ({
    default: m.GroceryFeatures,
  })),
);

const GroceryFullBanner = dynamic(() =>
  import('@/features/grocery-shop/components/GroceryFullBanner').then((m) => ({
    default: m.GroceryFullBanner,
  })),
);
const GroceryShopFAQ = dynamic(() =>
  import('@/features/grocery-shop/components/GroceryShopFAQ').then((m) => ({
    default: m.GroceryShopFAQ,
  })),
);

export const metadata: Metadata = {
  title: 'Approvisionnement professionnel',
  description:
    'Préparez vos achats de produits agricoles à Dakar. Consultez le catalogue et découvrez le principe des achats groupés par secteur.',
  robots: { index: false, follow: false },
};

export default function GroceryShopPage() {
  return (
    <div className="grocery-sections field">
      <SupplyHero />
      <GroceryFeatures />
      <GroceryIntroduction />
      <GroceryFeaturedProducts />
      <GroceryFullBanner />
      <GroceryOrderProcess />
      <GroceryValuePromise />
      <GroceryProfessionalCTA />
      <GroceryShopFAQ />
    </div>
  );
}
