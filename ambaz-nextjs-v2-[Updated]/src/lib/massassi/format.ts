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

/* Libellé compact pour les cartes produit, sans répéter l'unité de facturation :
   « Carton de 10 Kg calibre 5/6 »   -> « Carton 10 kg · Calibre 5/6 »
   « Sac de 25 Kg (2ème choix) »     -> « Sac 25 kg · 2ème choix »
   Un libellé qui ne suit pas ce modèle est renvoyé tel quel (la fiche produit et le panier gardent le libellé complet). */
export function compactPack(label: string): string {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const parens = Array.from(label.matchAll(/\(([^)]+)\)/g)).map((m) => m[1].trim());
  const base = label.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  const m = base.match(/^(\p{L}+)\s+de\s+(\d+(?:[.,]\d+)?)\s*(kg|g|l|cl|ml)\b\.?\s*(.*)$/iu);
  if (!m) return label.trim();
  const unit = m[3].toLowerCase() === 'l' ? 'L' : m[3].toLowerCase();
  const head = `${cap(m[1].toLowerCase())} ${m[2]} ${unit}`;
  const rest = [m[4].trim(), ...parens].filter(Boolean).map(cap);
  return [head, ...rest].join(' · ');
}
