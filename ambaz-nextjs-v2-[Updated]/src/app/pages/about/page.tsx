import type { Metadata } from 'next';
import { AboutContent } from '@/features/about/AboutContent';

export const metadata: Metadata = {
  title: { absolute: 'Qui sommes-nous ? | MASSASSI-AGRO — Distribution agricole au Sénégal' },
  description:
    'Découvrez MASSASSI-AGRO, notre mission, notre vision et notre approche de la distribution de produits agricoles en gros destinée aux professionnels du Sénégal.',
};

export default function AboutPage() {
  return <AboutContent />;
}
