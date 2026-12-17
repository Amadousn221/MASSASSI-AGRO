import type { Metadata } from 'next';
import { ServicesContent } from '@/features/services/ServicesContent';

export const metadata: Metadata = {
  title: { absolute: 'Fournisseurs agricoles au Sénégal | MASSASSI-AGRO' },
  description:
    'Fournisseurs, grossistes, importateurs et distributeurs : découvrez comment MASSASSI-AGRO rapproche vos produits agricoles des besoins des acheteurs professionnels au Sénégal.',
  alternates: { canonical: '/solutions/fournisseurs', languages: { 'fr-SN': '/solutions/fournisseurs', en: '/en/suppliers' } },
};

export default function SolutionsFournisseursPage() {
  return <ServicesContent profile="fournisseurs" />;
}
