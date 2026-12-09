import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailContent } from '@/features/products/components/ProductDetailContent';
import { groceryProducts } from '@/data/grocery-products';


interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = groceryProducts.find((p) => p.slug === slug);

  if (!product) {
    return { title: 'Produit introuvable' };
  }

  return {
    title: product.name,
    robots: { index: false, follow: false },
    description: 'Référence de démonstration — tarif, disponibilité et conditionnement à confirmer.',
    openGraph: {
      title: product.name,
      description: 'Référence de démonstration.',
      images: product.images.map((img) => ({ url: img.src })),
      type: 'website',
    },
  };
}

export async function generateStaticParams() {
  return groceryProducts.map((product) => ({
    slug: product.slug,
  }));
}

export default async function GroceryProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  if (!groceryProducts.some((product) => product.slug === slug)) notFound();

  return (
    <>
      <ProductDetailContent
        slug={slug}
        apiEndpoint="/api/grocery-products"
        productHrefBase="/grocery/product"
        cardVariant="grocery"
      />
    </>
  );
}

