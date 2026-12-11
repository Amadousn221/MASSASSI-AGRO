import type { Metadata } from 'next';
import Link from 'next/link';
import { catalogueMode } from '@/lib/catalogue/read';
import { Suspense } from 'react';
import { ShopPageContent } from '@/features/shop/components/ShopPageContent';

export const metadata: Metadata = {
  title: 'Catalogue professionnel',
  description:
    'Consultez les références agricoles par catégorie et vérifiez les formats et tarifs à confirmer.',
};

export default function GroceryShopPage() {
  return (
    <div className="massassi-catalogue-shell">
      <section className="field field-wrap editorial-catalogue-intro"><p>Consultez nos fruits, légumes et autres références en gros. Les prix et disponibilités sont confirmés avant validation.</p><Link className="field-btn" href="/grocery/devis">Demander un devis</Link></section>
      <Suspense
        fallback={
          <div className="container-main py-[4rem] text-center text-[1.6rem] text-body" role="status">
            Chargement…
          </div>
        }
      >
        <ShopPageContent
          basePath="/grocery/shop"
          apiEndpoint="/api/grocery-products"
          productHrefBase="/grocery/product"
          title={catalogueMode() === 'demo' ? 'Catalogue de démonstration' : 'Catalogue professionnel'}
          breadcrumbLabel="Catalogue"
          homeLabel="Accueil"
          homeHref="/home/grocery-shop"
          cardVariant="grocery"
        />
      </Suspense>
    </div>
  );
}
