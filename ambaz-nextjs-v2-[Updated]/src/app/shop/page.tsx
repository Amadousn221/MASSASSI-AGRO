import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopPageContent } from '@/features/shop/components/ShopPageContent';
import { pageMeta } from '@/lib/massassi/seo';

export const metadata: Metadata = pageMeta('Fruits, légumes et produits agricoles en gros', 'Catalogue de fruits, légumes, céréales, miel et huiles en gros au Sénégal. Consultez les prix en FCFA par sac, carton, caisse ou bouteille et passez commande en ligne.', '/shop', '/en/products');

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="container-main py-[4rem] text-center text-[1.6rem] text-body">Loading...</div>}>
      <ShopPageContent
        cardVariant="agro"
        title="Nos produits"
        heroText="Fruits, légumes, céréales, miel et huiles en gros, avec un montant minimum d’achat pour passer commande."
        heroImage="/massassi/editorial/wholesale-produce-display.webp"
      />
    </Suspense>
  );
}
