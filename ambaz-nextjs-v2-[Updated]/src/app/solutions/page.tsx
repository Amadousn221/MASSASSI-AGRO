import type { Metadata } from 'next';
import { ServicesContent } from '@/features/services/ServicesContent';

export const metadata: Metadata = {
  title: { absolute: 'Approvisionnement agricole en gros | MASSASSI-AGRO' },
  description:
    'Découvrez les services MASSASSI-AGRO pour l’achat en gros de fruits, légumes et produits agricoles par les professionnels au Sénégal.',
  alternates: { canonical: '/solutions', languages: { 'fr-SN': '/solutions', en: '/en/services' } },
};

export default function SolutionsPage() {
  return <ServicesContent profile="acheteurs" />;
}
