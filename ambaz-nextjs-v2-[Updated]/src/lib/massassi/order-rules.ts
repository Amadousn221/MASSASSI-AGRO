/*
  Règles commerciales de la commande, évaluées à l'identique dans le navigateur (retour immédiat)
  et sur le serveur (seule référence qui fait foi).

  Valeurs : AUCUNE n'est validée à ce jour.
  - Le minimum est « propre à chaque produit et à son conditionnement », communiqué avec la confirmation.
  - Aucun minimum global de commande n'est fixé.
  - Aucun palier de prix n'existe : les prix sont affichés par conditionnement, sans palier de volume.
  Tant qu'une valeur reste vide, la règle correspondante n'est pas appliquée et l'interface l'indique.
  Pour activer une règle, renseigner la valeur ici après validation du responsable (DEC-04) ; le panier,
  le checkout et l'API la prennent en compte sans autre modification.
*/

export type VolumeTier = { minQty: number; price: number };

export type OrderRules = {
  /** Montant minimum d'une commande, en FCFA entiers. null = non défini. */
  globalMinimumFcfa: number | null;
  /** Quantité minimale (en conditionnements entiers) par SKU de variante, ex. « MA-01-1 ». */
  minimumQtyBySku: Record<string, number>;
  /** Quantité minimale par produit (slug), cumulée sur toutes ses variantes. */
  minimumQtyByProduct: Record<string, number>;
  /** Paliers de prix par SKU de variante : prix unitaire FCFA à partir de minQty. Vide = aucun palier. */
  volumeTiers: Record<string, VolumeTier[]>;
};

export const ORDER_RULES: OrderRules = {
  globalMinimumFcfa: null,
  minimumQtyBySku: {},
  minimumQtyByProduct: {},
  volumeTiers: {},
};

export const MAX_QTY = 9999;

export type RuleLine = { variantId: string; sku: string; productSlug?: string; name: string; pack: string; price: number; qty: number };

export type RuleIssue = {
  code: 'invalid_qty' | 'below_product_minimum' | 'below_variant_minimum' | 'below_global_minimum' | 'unavailable';
  /** null = règle portant sur toute la commande */
  variantId: string | null;
  message: string;
};

const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const isValidQty = (q: unknown): q is number => typeof q === 'number' && Number.isInteger(q) && q >= 1 && q <= MAX_QTY;

/* Prix unitaire applicable : palier le plus élevé atteint, sinon prix catalogue. */
export function unitPriceFor(sku: string, qty: number, basePrice: number, rules: OrderRules = ORDER_RULES): number {
  const tiers = rules.volumeTiers[sku];
  if (!tiers?.length) return basePrice;
  const hit = [...tiers].filter((t) => qty >= t.minQty).sort((a, b) => b.minQty - a.minQty)[0];
  return hit ? hit.price : basePrice;
}

/* Vrai si au moins un SKU a un palier de prix ACTIF. Sert à n'afficher « Tarifs dégressifs » que lorsque la règle existe réellement. */
export const hasVolumeTiers = (skus: string[], rules: OrderRules = ORDER_RULES): boolean => skus.some((sku) => (rules.volumeTiers[sku]?.length ?? 0) > 0);

export const lineTotal = (price: number, qty: number) => price * qty;
export const subtotalOf = (lines: { price: number; qty: number }[]) => lines.reduce((s, l) => s + l.price * l.qty, 0);

export function evaluateRules(lines: RuleLine[], rules: OrderRules = ORDER_RULES): RuleIssue[] {
  const issues: RuleIssue[] = [];
  const perProduct = new Map<string, { qty: number; name: string }>();

  for (const l of lines) {
    if (!isValidQty(l.qty)) {
      issues.push({ code: 'invalid_qty', variantId: l.variantId, message: `${l.name} (${l.pack}) : indiquez une quantité entière, de 1 à ${fmt(MAX_QTY)}.` });
      continue;
    }
    const minSku = rules.minimumQtyBySku[l.sku];
    if (minSku && l.qty < minSku) {
      issues.push({ code: 'below_variant_minimum', variantId: l.variantId, message: `${l.name} (${l.pack}) : minimum ${fmt(minSku)} par commande, vous en avez ${fmt(l.qty)}.` });
    }
    if (l.productSlug) {
      const cur = perProduct.get(l.productSlug) ?? { qty: 0, name: l.name };
      cur.qty += l.qty;
      perProduct.set(l.productSlug, cur);
    }
  }
  for (const [slug, { qty, name }] of perProduct) {
    const min = rules.minimumQtyByProduct[slug];
    if (min && qty < min) {
      issues.push({ code: 'below_product_minimum', variantId: null, message: `${name} : minimum ${fmt(min)} conditionnements par commande, vous en avez ${fmt(qty)}.` });
    }
  }
  if (rules.globalMinimumFcfa && subtotalOf(lines) < rules.globalMinimumFcfa) {
    issues.push({ code: 'below_global_minimum', variantId: null, message: `Le montant minimum d'une commande est de ${fmt(rules.globalMinimumFcfa)} FCFA ; votre panier est à ${fmt(subtotalOf(lines))} FCFA.` });
  }
  return issues;
}

/* Vrai si au moins un minimum est défini (pilote le texte d'information de l'interface). */
export const hasDefinedMinimums = (rules: OrderRules = ORDER_RULES) =>
  rules.globalMinimumFcfa != null || Object.keys(rules.minimumQtyBySku).length > 0 || Object.keys(rules.minimumQtyByProduct).length > 0;
