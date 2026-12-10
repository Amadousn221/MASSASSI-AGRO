import type { Metadata } from 'next';
import { HomepageEntrance } from '@/components/shared/HomepageEntrance';
import dynamic from 'next/dynamic';

import { NutritionHero } from '@/features/nutrition/components/NutritionHero';
import { GroceryIntroduction } from '@/features/grocery-shop/components/GroceryIntroduction';
import { GroceryValuePromise } from '@/features/grocery-shop/components/GroceryValuePromise';
import { GroceryProfessionalCTA } from '@/features/grocery-shop/components/GroceryProfessionalCTA';
import { GroceryOrderProcess } from '@/features/grocery-shop/components/GroceryOrderProcess';
const GroceryFeaturedProducts = dynamic(() => import('@/features/grocery-shop/components/GroceryFeaturedProducts').then((m) => ({ default: m.GroceryFeaturedProducts })));
const GroceryFeatures = dynamic(() => import('@/features/grocery-shop/components/GroceryFeatures').then((m) => ({ default: m.GroceryFeatures })));

const GroceryFullBanner = dynamic(() => import('@/features/grocery-shop/components/GroceryFullBanner').then((m) => ({ default: m.GroceryFullBanner })));
const GroceryShopFAQ = dynamic(() => import('@/features/grocery-shop/components/GroceryShopFAQ').then((m) => ({ default: m.GroceryShopFAQ })));

export const metadata: Metadata = {
  title: 'Approvisionnement professionnel',
  description: 'Aperçu de la plateforme de distribution agricole pour les professionnels.',
  robots: { index: false, follow: false },
};

export default function GroceryShopPage() {
  return (
    <HomepageEntrance>
      <div className="grocery-sections">
        <NutritionHero professional showLocalPhoto={process.env.NODE_ENV === 'development'} />
        <GroceryFeatures />
        <GroceryIntroduction />
        <GroceryFeaturedProducts />
        <GroceryFullBanner />
        <GroceryOrderProcess />
        <GroceryValuePromise />
        <GroceryProfessionalCTA />
        <GroceryShopFAQ />

        <style>{`
          /* Spacing reduced for the professional storefront. */
          .grocery-sections {
            padding-top: 0;
            padding-bottom: 0;
          }
          .grocery-sections > * + * {
            margin-top: 48px;
          }
          .grocery-sections > .gf-section, .grocery-sections > .gsf-section { margin-top: 0; }
        `}</style>
      </div>
    </HomepageEntrance>
  );
}
