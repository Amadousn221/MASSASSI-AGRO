/* Enregistrement des commandes : serveur uniquement (fs, variables d'environnement). */
import { randomBytes } from 'node:crypto';
import { getStore } from './store';
import { formatFcfa, packCount } from './format';
import { FULFILMENTS, PROFILES, labelOf, type CheckoutFields } from './checkout';
import type { PricedLine } from './cart-pricing';

/*
  Canaux d'enregistrement (au moins un doit être configuré, sinon la route répond 503 en production) :
  - ORDERS_DIR : dossier où chaque commande est écrite en JSON (une commande = un fichier, jamais écrasé).
    En développement, à défaut, `.data/orders` à la racine de l'application (ignoré par Git).
    ATTENTION : sur un hébergement à disque éphémère, ce dossier n'est pas durable. Une base de données
    reste à décider (DEC-01) ; ce module est le seul endroit à adapter.
  - RESEND_API_KEY + DEVIS_EMAIL_TO + DEVIS_EMAIL_FROM : notification par e-mail (même canal que /api/devis).
*/

export type OrderRecord = {
  ref: string;
  createdAt: string; // ISO UTC
  status: 'a_confirmer';
  customer: { firstName: string; lastName: string; company: string; phone: string; email: string; profile: string };
  fulfilment: string;
  deliveryPlace: string;
  notes: string;
  couponCode: string;
  termsAcceptedAt: string;
  lines: { variantId: string; sku: string; name: string; pack: string; unitPrice: number; qty: number; lineTotal: number }[];
  subtotalFcfa: number;
  /** Prix figés à l'envoi ; disponibilités, minimums et frais de transport restent à confirmer par MASSASSI-AGRO. */
  mention: string;
};

export const ORDER_MENTION = 'Commande à confirmer : disponibilités et conditions vérifiées par MASSASSI-AGRO avant tout règlement. Paiement à la livraison ou par Wave.';

export function newOrderRef(now = new Date()): string {
  return `C-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

export function buildOrder(ref: string, f: CheckoutFields, lines: PricedLine[], subtotal: number, couponCode: string, now = new Date()): OrderRecord {
  return {
    ref,
    createdAt: now.toISOString(),
    status: 'a_confirmer',
    customer: { firstName: f.firstName.trim(), lastName: f.lastName.trim(), company: f.company.trim(), phone: f.phone.trim(), email: f.email.trim(), profile: f.profile },
    fulfilment: f.fulfilment,
    deliveryPlace: f.fulfilment === 'transport' ? f.deliveryPlace.trim() : '',
    notes: f.notes.trim(),
    couponCode: couponCode.trim(),
    termsAcceptedAt: now.toISOString(),
    lines: lines.map((l) => ({ variantId: l.variantId, sku: l.sku, name: l.name, pack: l.pack, unitPrice: l.price, qty: l.qty, lineTotal: l.lineTotal })),
    subtotalFcfa: subtotal,
    mention: ORDER_MENTION,
  };
}

/* Le stockage passe par l'interface `RecordStore` (voir ./store) : seul point à brancher sur WordPress. */
export { ordersDir } from './store';

export async function persistOrder(order: OrderRecord): Promise<boolean> {
  const store = getStore();
  if (!store) return false;
  await store.create('order', order);
  return true;
}

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.DEVIS_EMAIL_TO && process.env.DEVIS_EMAIL_FROM);

export function orderText(o: OrderRecord): string {
  return [
    `Commande ${o.ref} (à confirmer)`,
    '',
    `Nom : ${o.customer.firstName} ${o.customer.lastName}`,
    `Société : ${o.customer.company}`,
    `Téléphone / WhatsApp : ${o.customer.phone}`,
    `E-mail : ${o.customer.email || 'non renseigné'}`,
    `Activité : ${labelOf(PROFILES, o.customer.profile)}`,
    `Transport : ${labelOf(FULFILMENTS, o.fulfilment)}${o.deliveryPlace ? ` — lieu : ${o.deliveryPlace}` : ''}`,
    '',
    'Produits :',
    ...o.lines.map((l) => `- ${l.name}, ${l.pack} (${l.sku}) : ${packCount(l.pack, l.qty)} x ${formatFcfa(l.unitPrice)} = ${formatFcfa(l.lineTotal)}`),
    `Total aux prix affichés : ${formatFcfa(o.subtotalFcfa)} (hors transport)`,
    '',
    `Précisions : ${o.notes || '—'}`,
    `Code promo à vérifier : ${o.couponCode || '—'}`,
    '',
    o.mention,
  ].join('\n');
}

/* Notification interne par e-mail (Resend). Renvoie false si le canal n'est pas configuré. */
export async function sendNotificationEmail(subject: string, text: string, replyTo?: string): Promise<boolean> {
  const { RESEND_API_KEY, DEVIS_EMAIL_TO, DEVIS_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !DEVIS_EMAIL_TO || !DEVIS_EMAIL_FROM) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: DEVIS_EMAIL_FROM,
      to: DEVIS_EMAIL_TO.split(',').map((s) => s.trim()).filter(Boolean),
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  return res.ok;
}

export const sendOrderEmail = (o: OrderRecord) =>
  sendNotificationEmail(`Commande ${o.ref} : ${o.customer.company}`, orderText(o), o.customer.email || undefined);

/* Limiteur simple en mémoire : 5 demandes par adresse et par fenêtre de 10 minutes (un limiteur par route). */
export function createRateLimiter(max = 5, windowMs = 10 * 60 * 1000) {
  const hits = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > max;
  };
}
export const rateLimited = createRateLimiter();
