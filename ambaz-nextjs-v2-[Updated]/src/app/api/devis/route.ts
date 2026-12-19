import { NextRequest, NextResponse } from 'next/server';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { priceCart } from '@/lib/massassi/cart-pricing';
import { createRateLimiter, emailConfigured, sendNotificationEmail } from '@/lib/massassi/order-server';
import { buildQuoteRequest, newQuoteRef, quoteText } from '@/lib/massassi/quote-request';
import { validateQuote, type QuoteFields, type QuotePayload } from '@/lib/massassi/quote';
import { getStore, isValidIdempotencyKey, saveRecord } from '@/lib/massassi/store';
import { publishEvent, quoteRequestedEvent } from '@/lib/massassi/events';

/*
  Demande de devis (spécification Devis B2B, phase 1) : enregistrée puis traitée manuellement.
  Ce n'est pas une commande ferme. Prix, libellés et disponibilité viennent du catalogue serveur.
  Stockage via l'interface RecordStore : WordPress (STORE_DRIVER=wordpress, mode strict, sans repli) ou JSON local en développement.
  Après un enregistrement réussi : événement « quote.requested » (notifications Brevo à venir, aucun envoi tant que Brevo est inactif).
  Réponses : 201 {ref} · 200 {ref, replayed} (même clé d'idempotence) · 400 JSON invalide · 422 validation ·
  429 trop de demandes · 502 WordPress en échec (réessayer) · 503 non configuré.
*/

const rateLimited = createRateLimiter();
const str = (v: unknown, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : '');

function storeConfigured(): boolean {
  try {
    return Boolean(getStore());
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  let body: Partial<QuotePayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  /* Robots : champ piège rempli ou formulaire envoyé en moins de 3 s. Réponse neutre, rien n'est enregistré. */
  if (str(body.website) || (typeof body.elapsed === 'number' && body.elapsed < 3000)) {
    return NextResponse.json({ ok: true, ref: null }, { status: 201 });
  }

  const fields: QuoteFields = {
    name: str(body.name, 200),
    company: str(body.company, 200),
    phone: str(body.phone, 40),
    email: str(body.email, 250),
    profile: str(body.profile, 40),
    need: str(body.need, 40),
    fulfilment: str(body.fulfilment, 20),
    deliveryPlace: str(body.deliveryPlace, 400),
    desiredDate: str(body.desiredDate, 10),
    other: str(body.other),
    message: str(body.message),
  };
  const orderNote = str(body.orderNote, 1000).trim();
  const couponCode = str(body.couponCode, 80).trim();
  const idempotencyKey = isValidIdempotencyKey(body.idempotencyKey) ? body.idempotencyKey : null;

  /* Prix et libellés repris du catalogue serveur, jamais du navigateur. Une variante retirée du catalogue
     n'empêche pas la demande : elle part en traitement manuel. Une quantité invalide est refusée. */
  const rawLines = Array.isArray(body.lines) ? body.lines.slice(0, 60) : [];
  const cart = priceCart(rawLines, getAgroCatalog());
  const badQty = cart.issues.filter((i) => i.code === 'invalid_qty');

  const errors = validateQuote(fields);
  if (Object.keys(errors).length > 0 || badQty.length > 0) {
    return NextResponse.json({ error: 'validation', errors, issues: badQty }, { status: 422 });
  }

  /* Limite appliquée aux seules demandes valides : corriger un formulaire ne consomme pas le quota. */
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const quote = buildQuoteRequest(newQuoteRef(), fields, cart, { orderNote, couponCode, idempotencyKey });

  const saved = await saveRecord('quote', quote, idempotencyKey ?? undefined);
  let ref = quote.ref;
  if (saved.stored) {
    ref = saved.ref; // en mode WordPress, la référence est celle fixée par WordPress
    if (saved.replayed) return NextResponse.json({ ok: true, ref, replayed: true }, { status: 200 }); // pas de second envoi
  } else {
    console.error('[devis] enregistrement impossible', quote.ref, { reason: saved.reason, retryable: saved.retryable, detail: saved.detail });
    /* Mode WordPress : jamais de repli silencieux (ni JSON, ni e-mail). L'utilisateur peut réessayer, rien n'a été enregistré. */
    if (saved.strict) {
      const notConfigured = saved.reason !== 'failed';
      return NextResponse.json({ error: notConfigured ? 'not_configured' : 'send_failed', retryable: saved.retryable }, { status: notConfigured ? 503 : 502 });
    }
  }

  /* Canal historique (hors WordPress) : notification interne par e-mail. En mode WordPress, les notifications relèvent de WordPress et de Brevo. */
  let notified = false;
  if (!saved.stored || saved.driver !== 'wordpress') {
    try {
      notified = await sendNotificationEmail(`Demande de devis ${ref} : ${quote.customer.company}`, quoteText({ ...quote, ref }), quote.customer.email || undefined);
    } catch {
      console.error('[devis] e-mail impossible', quote.ref);
    }
  }

  if (!saved.stored && !notified) {
    const configured = storeConfigured() || emailConfigured();
    console.error('[devis] demande non enregistrée', quote.ref, configured ? 'canal en échec' : 'aucun canal configuré');
    return NextResponse.json({ error: configured ? 'send_failed' : 'not_configured' }, { status: configured ? 502 : 503 });
  }

  await publishEvent(quoteRequestedEvent(ref, { ...quote, ref }));
  console.info('[devis] enregistrée', ref, { stored: saved.stored, notified });
  return NextResponse.json({ ok: true, ref, stored: saved.stored, notified }, { status: 201 });
}
