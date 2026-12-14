export type CatalogVariant = { id: string; label: string; price: number; sku: string };

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  image: string;
  alt: string;
  order: number;
  variants: CatalogVariant[];
};

/* 12500 -> « 12 500 » avec espace fine insécable, identique côté serveur et navigateur. */
export function formatNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatFcfa(n: number): string {
  return `${formatNumber(n)} FCFA`;
}

/* « Sac de 25 Kg (1er choix) » -> « sac » ; sert aux quantités : « 10 sacs » */
export function packNoun(label: string): string {
  const first = label.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  return first || 'unité';
}

export function packCount(label: string, qty: number): string {
  const noun = packNoun(label);
  return `${formatNumber(qty)} ${qty > 1 && !noun.endsWith('s') ? `${noun}s` : noun}`;
}

/* Poids ou volume total quand le conditionnement l'indique : « Sac de 25 Kg » x 10 -> « 250 kg » */
export function packVolume(label: string, qty: number): string | null {
  const kg = label.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
  if (kg) return `${formatNumber(parseFloat(kg[1].replace(',', '.')) * qty)} kg`;
  const l = label.match(/(\d+(?:[.,]\d+)?)\s*l\b/i);
  if (l) return `${formatNumber(parseFloat(l[1].replace(',', '.')) * qty)} L`;
  return null;
}

/* Libellé court pour les listes de prix : « Sac de 25 Kg (1er choix) » -> « sac 25 kg, 1er choix » */
export function shortPack(label: string): string {
  return label
    .replace(/\s+de\s+/i, ' ')
    .replace(/kg/gi, 'kg')
    .replace(/\s*\((.+)\)\s*$/, ', $1')
    .replace(/^./, (c) => c.toLowerCase());
}
