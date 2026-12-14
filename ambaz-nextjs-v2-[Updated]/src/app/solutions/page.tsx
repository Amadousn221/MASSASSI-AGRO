import type { Metadata } from 'next';
import { ServicesContent } from '@/features/services/ServicesContent';

export const metadata: Metadata = {
  title: { absolute: 'Nos services | MASSASSI-AGRO — Approvisionnement agricole B2B' },
  description:
    'Découvrez les solutions MASSASSI-AGRO pour les acheteurs professionnels et les fournisseurs de produits agricoles au Sénégal.',
  alternates: { canonical: '/solutions' },
};

export default function SolutionsPage() {
  return <ServicesContent profile="acheteurs" />;
}
