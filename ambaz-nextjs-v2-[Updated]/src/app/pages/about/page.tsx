import type { Metadata } from 'next';
import { AboutContent } from '@/features/about/AboutContent';

export const metadata: Metadata = {
  title: { absolute: 'À propos de MASSASSI-AGRO | Grossiste agricole à Dakar' },
  description:
    'Découvrez le rôle de MASSASSI-AGRO dans la distribution de produits agricoles en gros pour grossistes, commerces, restaurants et hôtels au Sénégal.',
  alternates: { canonical: '/pages/about', languages: { 'fr-SN': '/pages/about', en: '/en/about' } },
};

export default function AboutPage() {
  return <AboutContent />;
}
