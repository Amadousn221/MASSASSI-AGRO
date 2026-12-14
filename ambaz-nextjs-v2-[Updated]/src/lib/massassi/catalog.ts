/* À appeler côté serveur uniquement : products.json ne doit pas partir dans le bundle client. */
import productsData from '@/data/products.json';
import type { CatalogProduct } from './format';

type RawProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  images: { src: string; alt: string }[];
  variants: { id: string; size: string; price: number; sku: string; available: boolean }[];
};

/* Produits MASSASSI-AGRO uniquement (identifiants « agro- »), dans l'ordre du fichier de données. */
export function getAgroCatalog(): CatalogProduct[] {
  return (productsData as unknown as RawProduct[])
    .filter((p) => p.id.startsWith('agro-'))
    .map((p, order) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      image: p.images[0]?.src ?? '/massassi/products/placeholder.svg',
      alt: p.images[0]?.alt ?? p.name,
      order,
      variants: p.variants
        .filter((v) => v.available)
        .map((v) => ({ id: v.id, label: v.size, price: v.price, sku: v.sku })),
    }))
    .filter((p) => p.variants.length > 0);
}
