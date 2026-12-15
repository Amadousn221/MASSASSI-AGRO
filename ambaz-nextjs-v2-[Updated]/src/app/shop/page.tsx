import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopPageContent } from '@/features/shop/components/ShopPageContent';

export const metadata: Metadata = {
  title: 'Nos produits | MASSASSI-AGRO',
  description: 'Fruits, légumes, céréales, miel et huiles en gros pour les professionnels du Sénégal, par conditionnement et avec un minimum de commande par produit.',
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="container-main py-[4rem] text-center text-[1.6rem] text-body">Loading...</div>}>
      <ShopPageContent
        title="Nos produits"
        heroText="Fruits, légumes, céréales, miel et huiles en gros, par conditionnement et avec un minimum de commande par produit. Les prix affichés sont des prix de référence, confirmés avec votre commande."
        heroImage="/massassi/hero-home.jpg"
      />
    </Suspense>
  );
}
