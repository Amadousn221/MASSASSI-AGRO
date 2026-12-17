import type { Metadata } from 'next';
import { EnglishSite } from '@/features/english/EnglishSite';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { pageMeta, productBreadcrumbSchema, productMeta, productSchema } from '@/lib/massassi/seo';

type PageProps = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ category?: string; q?: string }>;
};

const englishPages: Record<string, [string, string, string]> = {
  '': ['Wholesale fruit and vegetables in Senegal', 'MASSASSI-AGRO supplies fruit, vegetables and other agricultural products in wholesale quantities to businesses in Senegal.', '/'],
  products: ['Wholesale fruit and vegetables catalogue', 'Browse wholesale fruit, vegetables, cereals, honey and oils in Senegal. Choose packaging and quantities, then place your order online.', '/shop'],
  about: ['About our wholesale business', 'Learn how MASSASSI-AGRO serves wholesalers, shops, restaurants and hotels with agricultural products in Senegal.', '/pages/about'],
  services: ['Wholesale supply services', 'Wholesale agricultural products and online ordering for professional buyers in Senegal.', '/solutions'],
  suppliers: ['Solutions for agricultural suppliers', 'Find out how MASSASSI-AGRO works with agricultural suppliers, wholesalers, importers and distributors in Senegal.', '/solutions/fournisseurs'],
  faq: ['Wholesale ordering questions', 'Answers about packaging, minimum quantities, displayed prices, order confirmation and product handover.', '/pages/faq'],
  contact: ['Contact our team in Dakar', 'Contact MASSASSI-AGRO in Dakar about wholesale fruit and vegetables, packaging or an order.', '/pages/contact'],
  legal: ['Legal notice', 'MASSASSI-AGRO business identification, registration and contact details in Senegal.', '/pages/legal-notice'],
  terms: ['Terms of use', 'Terms for using the MASSASSI-AGRO website and placing wholesale orders in Senegal.', '/pages/terms-of-service'],
  privacy: ['Privacy policy', 'How MASSASSI-AGRO handles information submitted when contacting us or placing an order.', '/pages/privacy-policy'],
  refunds: ['Claims and refunds', 'How to report a problem with a confirmed MASSASSI-AGRO wholesale order.', '/pages/refund-policy'],
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug = [] } = await params;
  if (slug[0] === 'products' && slug[1]) {
    const product = getAgroCatalog().find((p) => p.slug === slug[1] && p.image !== '/massassi/products/placeholder.svg');
    return product ? productMeta(product, true) : { robots: { index: false, follow: false } };
  }
  const key = slug[0] ?? '';
  const info = englishPages[key];
  if (!info) return { robots: { index: false, follow: false } };
  const [title, description, frenchPath] = info;
  const path = `/en${key ? `/${key}` : ''}`;
  const meta = pageMeta(title, description, path, frenchPath);
  return ['legal', 'terms', 'privacy', 'refunds'].includes(key) ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function EnglishPage({ params, searchParams }: PageProps) {
  const [{ slug = [] }, { category = '', q = '' }] = await Promise.all([params, searchParams]);
  const products = getAgroCatalog();
  const product = slug[0] === 'products' && slug[1] ? products.find((p) => p.slug === slug[1] && p.image !== '/massassi/products/placeholder.svg') : undefined;
  return <>
    {product && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([productSchema(product, true), productBreadcrumbSchema(product, true)]) }} />}
    <EnglishSite segments={slug} products={products} category={category} query={q} />
  </>;
}
