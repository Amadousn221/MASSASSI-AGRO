import { NextRequest, NextResponse } from 'next/server';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { hasBlockingProblem, priceCart } from '@/lib/massassi/cart-pricing';
import { validateCheckout, type CheckoutFields, type CheckoutPayload } from '@/lib/massassi/checkout';
import { buildOrder, emailConfigured, newOrderRef, ordersDir, persistOrder, rateLimited, sendOrderEmail } from '@/lib/massassi/order-server';

/*
  Enregistrement d'une commande à confirmer. Aucun paiement.
  Le serveur refait tout : validation des champs, prix, disponibilité et règles commerciales.
  Réponses : 201 {ref} · 400 JSON invalide · 409 prix modifiés · 422 validation · 429 trop de demandes · 502/503 enregistrement impossible.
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

  let stored = false;
  try {
    stored = await persistOrder(order);
  } catch {
    console.error('[commandes] écriture impossible', order.ref);
  }
  let notified = false;
  try {
    notified = await sendOrderEmail(order);
  } catch {
    console.error('[commandes] e-mail impossible', order.ref);
  }

  if (!stored && !notified) {
    const configured = Boolean(ordersDir()) || emailConfigured();
    console.error('[commandes] commande non enregistrée', order.ref, configured ? 'canal en échec' : 'aucun canal configuré');
    return NextResponse.json({ error: configured ? 'send_failed' : 'not_configured' }, { status: configured ? 502 : 503 });
  }

  console.info('[commandes] enregistrée', order.ref, { stored, notified });
  return NextResponse.json({ ok: true, ref: order.ref, subtotal: order.subtotalFcfa, stored, notified }, { status: 201 });
}
