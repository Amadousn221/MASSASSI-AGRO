import type { Metadata } from 'next';
import '@/features/home/massassi/home.css';
import { QuoteForm } from '@/features/home/massassi/QuoteForm';

export const metadata: Metadata = {
  title: 'Passer commande',
  description: 'Préparez et transmettez votre commande de fruits et légumes en gros à MASSASSI-AGRO.',
  robots: { index: false, follow: false },
};

export default function CommandePage() {
  return <QuoteForm />;
}
