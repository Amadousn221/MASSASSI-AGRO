/*
  Adaptateur : fiche publique WordPress -> objet Product du gabarit de fiche produit (identique au catalogue historique).
  Aucune donnée inventée : pas de conditionnement, pas de variante, pas de prix tant que WordPress n'en valide pas.
  Un produit WordPress n'a jamais de variante achetable ici : le panier ne sait pas chiffrer un code WordPress,
  l'achat direct reste donc fermé et la demande de devis est l'action principale.
*/
import type { PublicCatalogueItem } from './types';

/* Le type de retour est structurellement celui de Product (types/product.ts) : vérifié à l'usage dans la fiche. */
export function catalogueItemToProduct(item: PublicCatalogueItem) {
  const category = item.categories[0]?.family || item.categories[0]?.name || 'Catalogue';
  return {
    id: `wp-${item.code}`,
    slug: item.code,
    name: item.name,
    vendor: 'MASSASSI-AGRO',
    price: 0,
    compareAtPrice: null as number | null,
    currency: 'XOF',
    images: item.image ? [{ id: `${item.code}-1`, src: item.image.url, alt: item.image.alt || item.name }] : [{ id: `${item.code}-ph`, src: '/massassi/products/placeholder.svg', alt: 'Photo à venir' }],
    variants: [] as never[],
    colors: [] as never[],
    sizes: [] as string[],
    category,
    tags: [] as string[],
    brand: 'MASSASSI-AGRO',
    availability: (item.route === 'none' ? 'out-of-stock' : 'in-stock') as 'in-stock' | 'out-of-stock',
    badge: null as null,
    description: item.summary,
    features: [] as string[],
    rating: 0,
    reviewCount: 0,
    reviews: [] as never[],
    relatedProducts: [] as string[],
    pairsWellWith: [] as string[],
    createdAt: '',
    sku: item.code,
    countdownEnd: null as string | null,
  };
}
