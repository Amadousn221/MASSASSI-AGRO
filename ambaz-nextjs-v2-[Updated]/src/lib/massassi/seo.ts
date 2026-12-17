import type { Metadata } from 'next';
import type { CatalogProduct } from './format';
import { englishName, englishPack } from '@/features/english/copy';

export const brandName = 'MASSASSI-AGRO';
export const siteUrl = 'https://massassi-agro.vercel.app';
export const defaultDescription = 'Fournisseur de fruits et légumes en gros à Dakar et au Sénégal pour grossistes, commerces, restaurants et hôtels. Commande en ligne par sac, carton ou caisse.';
export const socialImage = '/massassi/editorial/wholesale-produce-display.webp';

export function pageMeta(title: string, description: string, path: string, englishPath?: string, image = socialImage): Metadata {
  return {
    title: { absolute: `${title} | ${brandName}` },
    description,
    alternates: {
      canonical: path,
      ...(englishPath ? { languages: { 'fr-SN': path, 'en': englishPath, 'x-default': path } } : {}),
    },
    openGraph: { type: 'website', siteName: brandName, locale: path.startsWith('/en') ? 'en_US' : 'fr_SN', title: `${title} | ${brandName}`, description, url: path, images: [{ url: image, alt: 'Fruits et légumes en gros MASSASSI-AGRO' }] },
    twitter: { card: 'summary_large_image', title: `${title} | ${brandName}`, description, images: [image] },
  };
}

export function productMeta(product: CatalogProduct, english = false): Metadata {
  const title = english ? `${englishName(product)} wholesale in Senegal` : `${product.name} en gros à Dakar`;
  const description = english
    ? `Buy ${englishName(product).toLowerCase()} wholesale from MASSASSI-AGRO in Senegal. Packaging: ${product.variants.map((v) => englishPack(v.label)).join(', ')}. Order online; availability is checked before confirmation.`
    : `${product.name} en gros pour les professionnels au Sénégal. Conditionnement : ${product.variants.map((v) => v.label.toLowerCase()).join(', ')}. Prix affiché en FCFA, commande en ligne.`;
  const frPath = `/products/${product.slug}`;
  const enPath = `/en/products/${product.slug}`;
  const path = english ? enPath : frPath;
  return {
    ...pageMeta(title, description, path, english ? frPath : enPath, product.image),
    openGraph: { type: 'website', siteName: brandName, locale: english ? 'en_US' : 'fr_SN', title: `${title} | ${brandName}`, description, url: path, images: [{ url: product.image, alt: product.alt }] },
  };
}

export function productSchema(product: CatalogProduct, english = false) {
  const path = `${english ? '/en' : ''}/products/${product.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: english ? englishName(product) : product.name,
    description: english ? `Wholesale ${englishName(product).toLowerCase()} for professional buyers in Senegal.` : `${product.name} en gros pour les professionnels au Sénégal.`,
    image: [new URL(product.image, siteUrl).toString()],
    brand: { '@type': 'Brand', name: brandName },
    offers: product.variants.map((variant) => ({
      '@type': 'Offer',
      name: english ? englishPack(variant.label) : variant.label,
      sku: variant.sku,
      price: variant.price,
      priceCurrency: 'XOF',
      url: new URL(path, siteUrl).toString(),
      seller: { '@type': 'Organization', name: brandName },
    })),
  };
}

export function productBreadcrumbSchema(product: CatalogProduct, english = false) {
  const prefix = english ? '/en' : '';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: english ? 'Home' : 'Accueil', item: `${siteUrl}${prefix || '/'}` },
      { '@type': 'ListItem', position: 2, name: english ? 'Products' : 'Produits', item: `${siteUrl}${english ? '/en/products' : '/shop'}` },
      { '@type': 'ListItem', position: 3, name: english ? englishName(product) : product.name, item: `${siteUrl}${prefix}/products/${product.slug}` },
    ],
  };
}
