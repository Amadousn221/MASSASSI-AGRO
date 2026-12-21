/*
  Produits complémentaires de la fiche (« Complétez votre commande ») pour les deux catalogues.
  Fonctions pures : aucune lecture de fichier ni d'API ici.
  Doublons : un produit WordPress déjà vendu dans la boutique historique (table de correspondance) n'est jamais proposé
  comme fiche WordPress, seule la fiche historique (avec prix) est proposée.
*/
import { compactPack, type CatalogProduct } from './format';
import type { PublicCatalogueItem } from './catalogue/types';
import { indicativeLabel } from './catalogue/to-product';

export type ComplementItem = {
  key: string;
  href: string;
  name: string;
  /** null : aucune photo, l'affichage utilise le visuel « Photo à venir ». */
  image: string | null;
  alt: string;
  pack: string;
  price: string;
  family: string;
};

export const PLACEHOLDER_IMAGE = '/massassi/products/placeholder.svg';

export function legacyToComplement(p: CatalogProduct, fmt: (n: number) => string): ComplementItem {
  const first = p.variants.reduce((best, v) => (v.price < best.price ? v : best), p.variants[0]);
  return {
    key: p.id, href: `/products/${p.slug}`, name: p.name, image: p.image, alt: p.alt,
    pack: compactPack(first.label), price: first.price > 0 ? fmt(first.price) : '', family: p.category,
  };
}

export function catalogueToComplement(i: PublicCatalogueItem, fmt: (n: number) => string): ComplementItem {
  const pack = i.pack.label || [i.pack.unit, i.pack.qty && i.pack.contentUnit ? `${i.pack.qty} ${i.pack.contentUnit}` : ''].filter(Boolean).join(' · ');
  return {
    key: i.code, href: `/catalogue/${i.code}`, name: i.name, image: i.image?.url ?? null, alt: i.image?.alt || i.name,
    pack, price: i.route === 'order' && i.priceFcfa !== null ? fmt(i.priceFcfa) : i.indicativePrice ? indicativeLabel(i.indicativePrice) : '', family: i.categories[0]?.family ?? '',
  };
}

/** Même famille d'abord, puis le reste ; l'élément courant est exclu ; ordre stable : on repart de l'élément qui suit le courant. */
export function pickComplements(currentKey: string, family: string, candidates: ComplementItem[], count = 4): ComplementItem[] {
  const idx = candidates.findIndex((c) => c.key === currentKey);
  const ordered = idx >= 0 ? [...candidates.slice(idx + 1), ...candidates.slice(0, idx)] : candidates;
  const seen = new Set<string>([currentKey]);
  const list = ordered.filter((c) => (seen.has(c.key) ? false : (seen.add(c.key), true)));
  const same = list.filter((c) => c.family === family);
  const others = list.filter((c) => c.family !== family);
  return [...same, ...others].slice(0, count);
}
