import type { Metadata } from 'next';
import { ServicesContent } from '@/features/services/ServicesContent';

export const metadata: Metadata = {
  title: { absolute: 'Solutions pour les fournisseurs | MASSASSI-AGRO — Approvisionnement agricole B2B' },
  description:
    'Fournisseurs, grossistes, importateurs et distributeurs : découvrez comment MASSASSI-AGRO rapproche vos produits agricoles des besoins des acheteurs professionnels au Sénégal.',
  alternates: { canonical: '/solutions/fournisseurs' },
};

export default function SolutionsFournisseursPage() {
  return <ServicesContent profile="fournisseurs" />;
}
