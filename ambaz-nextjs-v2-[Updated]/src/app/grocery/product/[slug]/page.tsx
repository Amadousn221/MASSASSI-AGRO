import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailContent } from '@/features/products/components/ProductDetailContent';
import { groceryProducts } from '@/data/grocery-products';
import { catalogueMode, readCatalogue } from '@/lib/catalogue/read';
import { orderRequestsEnabled } from '@/lib/orders/local-config';

export const dynamic = 'force-dynamic';


interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const products = catalogueMode() === 'supabase' ? await readCatalogue().catch(() => []) : groceryProducts;
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return { title: 'Produit introuvable' };
  }

  return {
    title: product.name,
    robots: { index: false, follow: false },
    description: catalogueMode() === 'supabase' ? product.description || 'Référence agricole professionnelle.' : 'Référence de démonstration — tarif, disponibilité et conditionnement à confirmer.',
    openGraph: {
      title: product.name,
      description: catalogueMode() === 'supabase' ? product.description || 'Référence agricole professionnelle.' : 'Référence de démonstration.',
      images: product.images.map((img) => ({ url: img.src })),
      type: 'website',
    },
  };
}

export default async function GroceryProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  if (catalogueMode() === 'demo') {
    if (!groceryProducts.some(product => product.slug === slug)) notFound();
  } else {
    const products = await readCatalogue().catch(() => null);
    if (products && !products.some(product => product.slug === slug)) notFound();
    // On an upstream failure the existing detail component displays an error, never a mock product.
  }

  return (
    <div className="field-product field">
      <ProductDetailContent
        slug={slug}
        apiEndpoint="/api/grocery-products"
        productHrefBase="/grocery/product"
        cardVariant="grocery"
        requestsEnabled={orderRequestsEnabled()}
      />
    </div>
  );
}
