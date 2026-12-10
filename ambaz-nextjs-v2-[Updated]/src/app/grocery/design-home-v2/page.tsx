import type { Metadata } from 'next';
import { NutritionHero } from '@/features/nutrition/components/NutritionHero';

export const metadata: Metadata = {
  title: 'Accueil V2 en revue',
  description: 'Aperçu local de la direction artistique MASSASSI-AGRO.',
  robots: { index: false, follow: false },
};

export default function DesignHomeV2Page() {
  return <NutritionHero professional showLocalPhoto />;
}
