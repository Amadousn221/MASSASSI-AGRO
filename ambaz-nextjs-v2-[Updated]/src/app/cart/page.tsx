import type { Metadata } from 'next';
import { CartPageContent } from '@/features/cart/components/CartPageContent';

export const metadata: Metadata = {
  title: 'Panier professionnel',
  description: 'Aperçu du panier professionnel.',
};

export default function CartPage() {
  return <CartPageContent professional />;
}
