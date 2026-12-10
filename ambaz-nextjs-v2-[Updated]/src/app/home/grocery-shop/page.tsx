import type { Metadata } from 'next';
import { HomepageEntrance } from '@/components/shared/HomepageEntrance';
import dynamic from 'next/dynamic';

const GroceryHero = dynamic(() => import('@/features/grocery-shop/components/GroceryHero').then((m) => ({ default: m.GroceryHero })));
const GroceryCategories = dynamic(() => import('@/features/grocery-shop/components/GroceryCategories').then((m) => ({ default: m.GroceryCategories })));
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
        <GroceryHero />
        <GroceryCategories />
        <GroceryFeatures />
        <GroceryFullBanner />
        <GroceryShopFAQ />

        <style>{`
          /* Spacing reduced for the professional storefront. */
          .grocery-sections {
            padding-top: 24px;
            padding-bottom: 48px;
          }
          .grocery-sections > * + * {
            margin-top: 48px;
          }
        `}</style>
      </div>
    </HomepageEntrance>
  );
}
