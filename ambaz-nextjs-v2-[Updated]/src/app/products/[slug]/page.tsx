import type { Metadata } from 'next';
import { ProductDetailContent } from '@/features/products/components/ProductDetailContent';
import productsData from '@/data/products.json';
import { electronicsStoreProducts } from '@/data/electronics-store-products';
import { footwearProducts } from '@/data/footwear-products';
import type { Product } from '@/types/product';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { legacyToComplement, pickComplements, type ComplementItem } from '@/lib/massassi/complements';
import { formatPrice } from '@/utils/formatPrice';
import { productBreadcrumbSchema, productMeta, productSchema } from '@/lib/massassi/seo';


const allProducts: Product[] = productsData as Product[];
const agroProducts = getAgroCatalog().filter((p) => p.image !== '/massassi/products/placeholder.svg');

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const agroProduct = agroProducts.find((p) => p.slug === slug);
  if (agroProduct) return productMeta(agroProduct);
  const product = allProducts.find((p) => p.slug === slug);

  if (!product) {
    return { title: 'Product Not Found', robots: { index: false, follow: false } };
  }

  return {
    title: product.name,
    description: product.description,
    robots: { index: false, follow: false },
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images.map((img) => ({ url: img.src })),
      type: 'website',
    },
  };
}

export async function generateStaticParams() {
  return [...allProducts, ...electronicsStoreProducts, ...footwearProducts].map((product) => ({
    slug: product.slug,
  }));
}

function getApiEndpoint(slug: string): string {
  if (slug.startsWith('ef-')) return '/api/elegant-fashion-products';
  if (slug.startsWith('jw-')) return '/api/jewellery-products';
  if (slug.startsWith('sn-')) return '/api/sneaker-products';
  if (slug.startsWith('fu-')) return '/api/furniture-products';
  if (slug.startsWith('ls-')) return '/api/lipstain-products';
  if (slug.startsWith('hp-')) return '/api/headphones-products';
  if (slug.startsWith('sk-')) return '/api/skin-care-products';
  if (slug.startsWith('es2-')) return '/api/electronics-store-products';
  if (slug.startsWith('fw-')) return '/api/footwear-products';
  if (slug.startsWith('f4-')) return '/api/fashion-04-products';
  if (slug.startsWith('f3-')) return '/api/fashion-03-products';
  if (slug.startsWith('aw-')) return '/api/active-wear-products';
  if (slug.startsWith('bp-')) return '/api/backpack-products';
  if (slug.startsWith('bb-')) return '/api/basketball-products';
  if (slug.startsWith('gl-')) return '/api/glasses-products';
  if (slug.startsWith('pl-')) return '/api/plumbing-supplies-products';
  if (slug.startsWith('bk-')) return '/api/book-products';
  if (slug.startsWith('jz-')) return '/api/jewelry-2-products';
  if (slug.startsWith('cf-')) return '/api/coffee-products';
  if (slug.startsWith('cd-')) return '/api/craft-and-decore-products';
  if (slug.startsWith('toy-')) return '/api/toys-products';
  if (slug.startsWith('sock-')) return '/api/socks-products';
  if (slug.startsWith('pod-')) return '/api/pod-products';
  return '/api/products';
}

/* Produits complémentaires : même catégorie d'abord, puis les autres ; le produit courant est exclu.
   Catalogue historique uniquement ici : la fiche reste statique et indépendante de WordPress. Les fiches WordPress du catalogue
   déjà vendues avec prix ici ne sont jamais proposées deux fois (voir /catalogue/[code]). */
function getComplements(slug: string, count = 4): ComplementItem[] {
  const current = agroProducts.find((p) => p.slug === slug);
  if (!current) return [];
  return pickComplements(current.id, current.category, agroProducts.map((p) => legacyToComplement(p, formatPrice)), count);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const apiEndpoint = getApiEndpoint(slug);
  const agroProduct = agroProducts.find((p) => p.slug === slug);

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(agroProduct ? [productSchema(agroProduct), productBreadcrumbSchema(agroProduct)] : getStructuredData(slug)),
        }}
      />
      <ProductDetailContent slug={slug} apiEndpoint={apiEndpoint} complements={agroProduct ? getComplements(slug) : []} />
    </>
  );
}

function getStructuredData(slug: string) {
  const product = allProducts.find((p) => p.slug === slug);
  if (!product) return {};

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((img) => img.src),
    description: product.description,
    brand: { '@type': 'Brand', name: product.vendor },
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      price: product.price.toFixed(2),
      priceCurrency: product.currency,
      availability: product.availability === 'in-stock'
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    aggregateRating: product.reviewCount > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating.toString(),
      reviewCount: product.reviewCount.toString(),
    } : undefined,
  };
}
