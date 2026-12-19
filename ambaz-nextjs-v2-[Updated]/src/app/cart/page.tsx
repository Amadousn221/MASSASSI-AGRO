import type { Metadata } from 'next';
import { CartPageContent } from '@/features/cart/components/CartPageContent';

export const metadata: Metadata = {
  title: 'Votre panier',
  description: 'Vérifiez votre panier de fruits et légumes en gros avant de passer commande.',
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartPageContent />;
}
