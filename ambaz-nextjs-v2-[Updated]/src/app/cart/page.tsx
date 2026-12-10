import type { Metadata } from 'next';
import { CartPageContent } from '@/features/cart/components/CartPageContent';
import { orderRequestsEnabled } from '@/lib/orders/local-config';
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Panier professionnel',
  description: 'Aperçu du panier professionnel.',
};

export default function CartPage() {
  return <CartPageContent professional requestsEnabled={orderRequestsEnabled()} confirmationsEnabled={process.env.MASSASSI_CONFIRMATIONS_ENABLED==='1'} />;
}
