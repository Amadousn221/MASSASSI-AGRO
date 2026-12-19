import type { MetadataRoute } from 'next';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { siteUrl } from '@/lib/massassi/seo';

const pages: [string, string, number][] = [
  ['/', '/en', 1],
  ['/shop', '/en/products', 0.9],
  ['/pages/about-2', '/en/about', 0.7],
  ['/solutions', '/en/services', 0.7],
  ['/solutions/fournisseurs', '/en/suppliers', 0.6],
  ['/pages/contact', '/en/contact', 0.5],
  ['/pages/faq', '/en/faq', 0.5],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const [frenchPath, englishPath, priority] of pages) {
    const alternates = { languages: { 'fr-SN': `${siteUrl}${frenchPath}`, en: `${siteUrl}${englishPath}` } };
    entries.push({ url: `${siteUrl}${frenchPath}`, changeFrequency: 'weekly', priority, alternates });
    entries.push({ url: `${siteUrl}${englishPath}`, changeFrequency: 'weekly', priority: priority - 0.1, alternates });
  }
  for (const product of getAgroCatalog().filter((p) => p.image !== '/massassi/products/placeholder.svg')) {
    const frenchPath = `/products/${product.slug}`;
    const englishPath = `/en/products/${product.slug}`;
    const alternates = { languages: { 'fr-SN': `${siteUrl}${frenchPath}`, en: `${siteUrl}${englishPath}` } };
    entries.push({ url: `${siteUrl}${frenchPath}`, changeFrequency: 'weekly', priority: 0.8, images: [`${siteUrl}${product.image}`], alternates });
    entries.push({ url: `${siteUrl}${englishPath}`, changeFrequency: 'weekly', priority: 0.7, images: [`${siteUrl}${product.image}`], alternates });
  }
  return entries;
}
