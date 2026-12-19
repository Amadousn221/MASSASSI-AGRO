/*
  Demande de devis : enregistrement, motifs de revue manuelle, texte de notification. Serveur uniquement.

  Phase 1 (spécification Devis B2B V1.0) : aucune offre automatique. Les règles commerciales (minimums, paliers,
  marges, coûts) ne sont pas validées, donc toute demande est traitée manuellement par l'équipe commerciale.
  Un devis est une offre commerciale, pas une commande ferme. Aucun coût ni marge dans cet enregistrement.
*/
import { randomBytes } from 'node:crypto';
import { formatFcfa, packCount } from './format';
import { FULFILMENTS, NEEDS, PROFILES, labelOf, type QuoteFields } from './quote';
import type { PricedCart } from './cart-pricing';
import type { StoredRecord } from './store';

/* Cycle de vie complet de la spécification ; la phase 1 ne produit que « demande_recue ». */
export const QUOTE_STATUSES = ['demande_recue', 'en_analyse', 'devis_emis', 'accepte', 'converti', 'refuse', 'expire', 'annule'] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

/* Motifs internes de traitement manuel (jamais montrés tels quels au client). */
export type ManualReviewReason =
  | 'regles_commerciales_non_validees'
  | 'aucun_produit_catalogue'
  | 'besoin_hors_catalogue'
  | 'produit_indisponible'
  | 'minimum_non_atteint';

export type QuoteRequestRecord = StoredRecord & {
  status: QuoteStatus;
  version: number;
  source: 'panier' | 'formulaire';
  idempotencyKey: string | null;
  customer: { name: string; company: string; phone: string; email: string; profile: string };
  need: string;
  fulfilment: string;
  deliveryPlace: string;
  desiredDate: string;
  offCatalogNeed: string;
  message: string;
  orderNote: string;
  couponCode: string;
  /** Lignes figées à l'envoi, aux prix du catalogue serveur. Indicatives : le devis émis fait foi. */
  lines: { variantId: string; sku: string; name: string; pack: string; unitPrice: number; qty: number; lineTotal: number }[];
  indicativeTotalFcfa: number;
  manualReview: ManualReviewReason[];
  mention: string;
};

export const QUOTE_MENTION =
  'Demande de devis : offre commerciale à établir par MASSASSI-AGRO, ce n’est pas une commande ferme. Prix, disponibilités, frais et conditions à confirmer ; le devis émis fait foi.';

export function newQuoteRef(now = new Date()): string {
  return `D-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

export function manualReviewReasons(fields: Pick<QuoteFields, 'other'>, cart: PricedCart): ManualReviewReason[] {
  const r: ManualReviewReason[] = ['regles_commerciales_non_validees'];
  if (cart.lines.length === 0) r.push('aucun_produit_catalogue');
  if (fields.other.trim()) r.push('besoin_hors_catalogue');
  if (cart.unavailable.length > 0) r.push('produit_indisponible');
  if (cart.issues.some((i) => i.code !== 'invalid_qty')) r.push('minimum_non_atteint');
  return r;
}

export function buildQuoteRequest(
  ref: string,
  f: QuoteFields,
  cart: PricedCart,
  extra: { orderNote: string; couponCode: string; idempotencyKey: string | null },
  now = new Date(),
): QuoteRequestRecord {
  return {
    ref,
    createdAt: now.toISOString(),
    status: 'demande_recue',
    version: 1,
    source: cart.lines.length > 0 ? 'panier' : 'formulaire',
    idempotencyKey: extra.idempotencyKey,
    customer: { name: f.name.trim(), company: f.company.trim(), phone: f.phone.trim(), email: f.email.trim(), profile: f.profile },
    need: f.need,
    fulfilment: f.fulfilment,
    deliveryPlace: f.fulfilment === 'transport' ? f.deliveryPlace.trim() : '',
    desiredDate: f.desiredDate,
    offCatalogNeed: f.other.trim(),
    message: f.message.trim(),
    orderNote: extra.orderNote,
    couponCode: extra.couponCode,
    lines: cart.lines.map((l) => ({ variantId: l.variantId, sku: l.sku, name: l.name, pack: l.pack, unitPrice: l.price, qty: l.qty, lineTotal: l.lineTotal })),
    indicativeTotalFcfa: cart.subtotal,
    manualReview: manualReviewReasons(f, cart),
    mention: QUOTE_MENTION,
  };
}

export function quoteText(q: QuoteRequestRecord): string {
  return [
    `Demande de devis ${q.ref} (à traiter manuellement)`,
    '',
    `Nom : ${q.customer.name}`,
    `Société : ${q.customer.company}`,
    `Téléphone / WhatsApp : ${q.customer.phone}`,
    `E-mail : ${q.customer.email || 'non renseigné'}`,
    `Activité : ${labelOf(PROFILES, q.customer.profile)}`,
    `Besoin : ${labelOf(NEEDS, q.need)}`,
    `Transport : ${labelOf(FULFILMENTS, q.fulfilment)}${q.deliveryPlace ? ` — zone : ${q.deliveryPlace}` : ''}`,
    `Date souhaitée : ${q.desiredDate || '—'}`,
    '',
    'Produits (prix catalogue du jour, indicatifs) :',
    ...(q.lines.length
      ? q.lines.map((l) => `- ${l.name}, ${l.pack} (${l.sku}) : ${packCount(l.pack, l.qty)} x ${formatFcfa(l.unitPrice)} = ${formatFcfa(l.lineTotal)}`)
      : ['- aucun produit du catalogue']),
    ...(q.lines.length ? [`Total aux prix affichés : ${formatFcfa(q.indicativeTotalFcfa)} (hors transport)`] : []),
    '',
    `Besoin hors catalogue : ${q.offCatalogNeed || '—'}`,
    `Message : ${q.message || '—'}`,
    `Note de commande : ${q.orderNote || '—'}`,
    `Code promo à vérifier : ${q.couponCode || '—'}`,
    '',
    `Motifs de traitement manuel : ${q.manualReview.join(', ')}`,
    q.mention,
  ].join('\n');
}
