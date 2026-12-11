import type { Metadata } from 'next';
import dynamic from 'next/dynamic';

import { SupplyHero } from '@/features/grocery-shop/components/SupplyHero';
import { GroceryIntroduction, GroceryPresentation } from '@/features/grocery-shop/components/GroceryIntroduction';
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
    'Fruits et légumes en gros pour les professionnels du Sénégal. Préparez votre demande et organisez votre enlèvement après confirmation.',
  robots: { index: false, follow: false },
};

export default function GroceryShopPage() {
  return (
    <div className="grocery-sections field">
      <SupplyHero />
      <GroceryFeatures />
      <GroceryPresentation />
      <GroceryFeaturedProducts />
      <GroceryIntroduction />
      <GroceryFullBanner />
      <GroceryValuePromise />
      <GroceryOrderProcess />
      <GroceryShopFAQ />
      <GroceryProfessionalCTA />
    </div>
  );
}
