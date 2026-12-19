/* Chiffrage serveur du panier : prix, libellés et disponibilité viennent du catalogue, jamais du navigateur. */
import { evaluateRules, isValidQty, subtotalOf, unitPriceFor, ORDER_RULES, type OrderRules, type RuleIssue, type RuleLine } from './order-rules';
import type { CatalogProduct } from './format';

export type PricedLine = RuleLine & { productId: string; image: string; lineTotal: number };

export type PricedCart = {
  lines: PricedLine[];
  /** Variantes absentes du catalogue (retirées ou indisponibles) : la commande est bloquée jusqu'à leur retrait. */
  unavailable: { variantId: string; message: string }[];
  issues: RuleIssue[];
  subtotal: number;
};

export function priceCart(
  input: { variantId: string; qty: number }[],
  catalog: CatalogProduct[],
  rules: OrderRules = ORDER_RULES,
): PricedCart {
  const lines: PricedLine[] = [];
  const unavailable: PricedCart['unavailable'] = [];
  const issues: RuleIssue[] = [];
  const seen = new Set<string>();

  for (const raw of input) {
    const variantId = typeof raw?.variantId === 'string' ? raw.variantId : '';
    if (!variantId || seen.has(variantId)) continue; // doublon : une seule ligne par conditionnement
    seen.add(variantId);

    let found: { p: CatalogProduct; v: CatalogProduct['variants'][number] } | null = null;
    for (const p of catalog) {
      const v = p.variants.find((x) => x.id === variantId);
      if (v) { found = { p, v }; break; }
    }
    if (!found) {
      unavailable.push({ variantId, message: 'Ce produit n’est plus disponible à la commande. Retirez-le de votre panier.' });
      continue;
    }
    const { p, v } = found;
    if (!isValidQty(raw.qty)) {
      issues.push({ code: 'invalid_qty', variantId, message: `${p.name} (${v.label}) : indiquez une quantité entière valide.` });
      continue;
    }
    const price = unitPriceFor(v.sku, raw.qty, v.price, rules);
    lines.push({ variantId, sku: v.sku, productSlug: p.slug, productId: p.id, name: p.name, pack: v.label, image: p.image, price, qty: raw.qty, lineTotal: price * raw.qty });
  }

  issues.push(...evaluateRules(lines, rules));
  return { lines, unavailable, issues, subtotal: subtotalOf(lines) };
}

export const hasBlockingProblem = (c: PricedCart) => c.unavailable.length > 0 || c.issues.length > 0;
