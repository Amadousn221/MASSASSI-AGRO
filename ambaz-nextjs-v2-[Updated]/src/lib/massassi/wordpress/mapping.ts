/*
  Traduction des enregistrements du site vers le contrat de l'API WordPress (docs/architecture/api-massassi-v1.md).
  Liste blanche : seuls les champs du contrat partent vers WordPress. Rien d'autre (ni mention, ni clé d'idempotence,
  ni référence, ni statut, ni date : le serveur WordPress les fixe). Aucun coût, aucune marge n'existe côté site.
  Les prix envoyés sont les prix catalogue figés à l'envoi : INDICATIFS tant que W5 n'est pas validé.
*/
import type { OrderRecord } from '../order-server';
import type { QuoteRequestRecord } from '../quote-request';

type WpLine = { variantId: string; sku: string; name: string; pack: string; unitPrice: number; qty: number; lineTotal: number; catalogCode?: string };

/* catalogCode (fiche catalogue WordPress) n'est transmis que s'il existe : les lignes historiques gardent exactement la même charge utile. */
const lines = (l: WpLine[]): WpLine[] =>
  l.map(({ variantId, sku, name, pack, unitPrice, qty, lineTotal, catalogCode }) => ({
    variantId, sku, name, pack, unitPrice, qty, lineTotal,
    ...(typeof catalogCode === 'string' && /^MA-C-\d{3}$/.test(catalogCode) ? { catalogCode } : {}),
  }));

export function toWpOrder(o: OrderRecord) {
  return {
    customer: {
      firstName: o.customer.firstName,
      lastName: o.customer.lastName,
      company: o.customer.company,
      phone: o.customer.phone,
      email: o.customer.email,
      profile: o.customer.profile,
    },
    fulfilment: o.fulfilment,
    deliveryPlace: o.deliveryPlace,
    notes: o.notes,
    couponCode: o.couponCode,
    termsAccepted: Boolean(o.termsAcceptedAt),
    lines: lines(o.lines),
    subtotalFcfa: o.subtotalFcfa,
  };
}

export function toWpQuote(q: QuoteRequestRecord) {
  return {
    source: q.source,
    customer: { name: q.customer.name, company: q.customer.company, phone: q.customer.phone, email: q.customer.email, profile: q.customer.profile },
    need: q.need,
    fulfilment: q.fulfilment,
    deliveryPlace: q.deliveryPlace,
    desiredDate: q.desiredDate,
    offCatalogNeed: q.offCatalogNeed,
    message: q.message,
    orderNote: q.orderNote,
    couponCode: q.couponCode,
    manualReview: q.manualReview,
    lines: lines(q.lines),
    indicativeTotalFcfa: q.indicativeTotalFcfa,
  };
}
