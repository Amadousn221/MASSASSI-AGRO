import { NextRequest, NextResponse } from 'next/server';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { hasBlockingProblem, priceCart } from '@/lib/massassi/cart-pricing';
import { validateCheckout, type CheckoutFields, type CheckoutPayload } from '@/lib/massassi/checkout';
import { buildOrder, emailConfigured, newOrderRef, ordersDir, rateLimited, sendOrderEmail } from '@/lib/massassi/order-server';
import { isValidIdempotencyKey, saveRecord } from '@/lib/massassi/store';
import { orderReceivedEvent, publishEvent } from '@/lib/massassi/events';

/*
  Enregistrement d'une commande à confirmer. Aucun paiement.
  Le serveur refait tout : validation des champs, prix, disponibilité et règles commerciales.
  Réponses : 201 {ref} · 400 JSON invalide · 409 prix modifiés · 422 validation · 200 {ref, replayed} (même clé d'idempotence) · 429 trop de demandes · 502 WordPress en échec (réessayer) · 503 non configuré.
  Stockage : WordPress (mode strict, sans repli) ou JSON local en développement ; événement « order.received » après succès.
*/

const str = (v: unknown, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : '');

export async function POST(req: NextRequest) {
  let body: Partial<CheckoutPayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  /* Robots : champ piège rempli ou formulaire envoyé en moins de 3 s. Réponse neutre, rien n'est enregistré. */
  if (str(body.website) || (typeof body.elapsed === 'number' && body.elapsed < 3000)) {
    return NextResponse.json({ ok: true, ref: null }, { status: 201 });
  }

  const fields: CheckoutFields = {
    firstName: str(body.firstName, 100),
    lastName: str(body.lastName, 100),
    company: str(body.company, 200),
    phone: str(body.phone, 40),
    email: str(body.email, 250),
    profile: str(body.profile, 40),
    fulfilment: str(body.fulfilment, 20),
    deliveryPlace: str(body.deliveryPlace, 400),
    notes: str(body.notes, 1200),
    acceptTerms: body.acceptTerms === true,
  };
  const couponCode = str(body.couponCode, 80);
  const idempotencyKey = isValidIdempotencyKey(body.idempotencyKey) ? body.idempotencyKey : null;

  const rawLines = Array.isArray(body.lines) ? body.lines.slice(0, 60) : [];
  const cart = priceCart(rawLines, getAgroCatalog());

  const errors = validateCheckout(fields, rawLines.length);
  if (Object.keys(errors).length > 0 || hasBlockingProblem(cart)) {
    return NextResponse.json({ error: 'validation', errors, unavailable: cart.unavailable, issues: cart.issues }, { status: 422 });
  }

  /* Prix modifiés depuis l'ajout au panier : le client doit reconfirmer le nouveau total. */
  if (typeof body.expectedTotal === 'number' && body.expectedTotal !== cart.subtotal) {
    return NextResponse.json({ error: 'price_changed', lines: cart.lines, subtotal: cart.subtotal }, { status: 409 });
  }

  /* Limite appliquée aux seules commandes valides : corriger un formulaire ne consomme pas le quota. */
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const order = buildOrder(newOrderRef(), fields, cart.lines, cart.subtotal, couponCode);

  const saved = await saveRecord('order', order, idempotencyKey ?? undefined);
  let ref = order.ref;
  if (saved.stored) {
    ref = saved.ref; // en mode WordPress, la référence est celle fixée par WordPress
    if (saved.replayed) return NextResponse.json({ ok: true, ref, replayed: true, subtotal: order.subtotalFcfa }, { status: 200 });
  } else {
    console.error('[commandes] enregistrement impossible', order.ref, { reason: saved.reason, retryable: saved.retryable, detail: saved.detail });
    /* Mode WordPress : jamais de repli silencieux (ni JSON, ni e-mail). Rien n'a été enregistré : l'utilisateur peut réessayer. */
    if (saved.strict) {
      const notConfigured = saved.reason !== 'failed';
      return NextResponse.json({ error: notConfigured ? 'not_configured' : 'send_failed', retryable: saved.retryable }, { status: notConfigured ? 503 : 502 });
    }
  }

  let notified = false;
  if (!saved.stored || saved.driver !== 'wordpress') {
    try {
      notified = await sendOrderEmail({ ...order, ref });
    } catch {
      console.error('[commandes] e-mail impossible', order.ref);
    }
  }

  if (!saved.stored && !notified) {
    const configured = Boolean(ordersDir()) || emailConfigured();
    console.error('[commandes] commande non enregistrée', order.ref, configured ? 'canal en échec' : 'aucun canal configuré');
    return NextResponse.json({ error: configured ? 'send_failed' : 'not_configured' }, { status: configured ? 502 : 503 });
  }

  await publishEvent(orderReceivedEvent(ref, { ...order, ref }));
  console.info('[commandes] enregistrée', ref, { stored: saved.stored, notified });
  return NextResponse.json({ ok: true, ref, subtotal: order.subtotalFcfa, stored: saved.stored, notified }, { status: 201 });
}
