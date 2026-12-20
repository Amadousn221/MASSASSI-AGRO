import type { Metadata } from 'next';
import { CheckoutPageContent } from '@/features/checkout/components/CheckoutPageContent';

export const metadata: Metadata = {
  title: 'Validation de la commande',
  description: 'Validez votre commande de fruits et légumes en gros. Paiement à la livraison ou par Wave : MASSASSI-AGRO confirme les disponibilités et les conditions de votre commande.',
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutPageContent />;
}
