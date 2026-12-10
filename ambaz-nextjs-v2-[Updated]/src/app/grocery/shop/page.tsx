import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopPageContent } from '@/features/shop/components/ShopPageContent';

export const metadata: Metadata = {
  title: 'Catalogue professionnel',
  description: 'Catalogue de démonstration — tarifs et disponibilité non confirmés.',
};

export default function GroceryShopPage() {
  return (
    <div className="massassi-catalogue-shell">
    <Suspense fallback={<div className="container-main py-[4rem] text-center text-[1.6rem] text-body" role="status">Chargement…</div>}>
      <ShopPageContent
        basePath="/grocery/shop"
        apiEndpoint="/api/grocery-products"
        productHrefBase="/grocery/product"
        title="Catalogue de démonstration"
        breadcrumbLabel="Catalogue"
        homeLabel="Accueil"
        homeHref="/home/grocery-shop"
        cardVariant="grocery"
      />
    </Suspense>
    </div>
  );
}
