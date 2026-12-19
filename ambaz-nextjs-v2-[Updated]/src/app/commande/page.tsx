import type { Metadata } from 'next';
import '@/features/home/massassi/home.css';
import { QuoteForm } from '@/features/home/massassi/QuoteForm';

export const metadata: Metadata = {
  title: 'Demande de devis',
  description: 'Demandez un devis pour vos fruits et légumes en gros auprès de MASSASSI-AGRO, avec ou sans produits du catalogue.',
  robots: { index: false, follow: false },
};

export default function CommandePage() {
  return <QuoteForm />;
}
