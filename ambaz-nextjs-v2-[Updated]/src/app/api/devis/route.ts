import { NextRequest, NextResponse } from 'next/server';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { formatFcfa, packCount } from '@/lib/massassi/format';
import { validateQuote, labelOf, PROFILES, NEEDS, type QuotePayload } from '@/lib/massassi/quote';

/*
  Demande de devis.
  Envoi par e-mail via l'API Resend si ces variables sont définies :
    RESEND_API_KEY     clé API Resend
    DEVIS_EMAIL_TO     destinataire(s), séparés par des virgules
    DEVIS_EMAIL_FROM   expéditeur vérifié chez Resend, ex. « MASSASSI-AGRO <devis@domaine.sn> »
  Sans configuration : en développement la demande est écrite dans la console ;
  en production la route répond 503 pour ne jamais perdre une demande en silence.
*/

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const str = (v: unknown, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : '');

export async function POST(req: NextRequest) {
  let body: Partial<QuotePayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  /* Robots : champ piège rempli ou formulaire envoyé en moins de 3 s. Réponse neutre, rien n'est envoyé. */
  if (str(body.website) || (typeof body.elapsed === 'number' && body.elapsed < 3000)) {
    return NextResponse.json({ ok: true, ref: null });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const fields = {
    name: str(body.name, 200),
    company: str(body.company, 200),
    phone: str(body.phone, 40),
    email: str(body.email, 200),
    profile: str(body.profile, 40),
    need: str(body.need, 40),
    other: str(body.other),
    message: str(body.message),
  };
  const orderNote = str(body.orderNote, 1000).trim();
  const transportNote = str(body.transportNote, 500).trim();
  const couponCode = str(body.couponCode, 80).trim();

  /* Prix et libellés repris des données serveur, jamais du navigateur. */
  const catalog = getAgroCatalog();
  const rawLines = Array.isArray(body.lines) ? body.lines.slice(0, 60) : [];
  const lines = rawLines.flatMap((l) => {
    const qty = Math.min(9999, Math.max(1, Math.round(Number(l?.qty)) || 1));
    for (const p of catalog) {
      const v = p.variants.find((x) => x.id === l?.variantId);
      if (v) return [{ name: p.name, pack: v.label, sku: v.sku, price: v.price, qty }];
    }
    return [];
  });

  const errors = validateQuote(fields, lines.length);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: 'validation', errors }, { status: 422 });
  }

  const now = new Date();
  const ref = `D-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);

  const text = [
    `Commande ${ref}`,
    '',
    `Nom : ${fields.name.trim()}`,
    `Société : ${fields.company.trim()}`,
    `Téléphone / WhatsApp : ${fields.phone.trim()}`,
    `E-mail : ${fields.email.trim() || 'non renseigné'}`,
    `Activité : ${labelOf(PROFILES, fields.profile)}`,
    `Besoin : ${labelOf(NEEDS, fields.need)}`,
    '',
    'Produits :',
    ...(lines.length
      ? lines.map((l) => `- ${l.name}, ${l.pack} (${l.sku}) : ${packCount(l.pack, l.qty)} x ${formatFcfa(l.price)} = ${formatFcfa(l.price * l.qty)}`)
      : ['- aucun produit du catalogue']),
    ...(lines.length ? [`Total aux prix affichés : ${formatFcfa(total)}`] : []),
    '',
    `Produits et quantités : ${fields.other.trim() || '—'}`,
    `Message : ${fields.message.trim() || '—'}`,
    `Note de commande : ${orderNote || '—'}`,
    `Indication de transport : ${transportNote || '—'}`,
    `Code promo à vérifier : ${couponCode || '—'}`,
  ].join('\n');

  const { RESEND_API_KEY, DEVIS_EMAIL_TO, DEVIS_EMAIL_FROM } = process.env;

  if (RESEND_API_KEY && DEVIS_EMAIL_TO && DEVIS_EMAIL_FROM) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: DEVIS_EMAIL_FROM,
        to: DEVIS_EMAIL_TO.split(',').map((s) => s.trim()).filter(Boolean),
        subject: `Commande ${ref} : ${fields.company.trim()}`,
        text,
        ...(fields.email.trim() ? { reply_to: fields.email.trim() } : {}),
      }),
    });
    if (!res.ok) {
      console.error('[devis] échec Resend', res.status, ref);
      return NextResponse.json({ error: 'send_failed' }, { status: 502 });
    }
    return NextResponse.json({ ok: true, ref });
  }

  if (process.env.NODE_ENV !== 'production') {
    console.info(`[devis] envoi e-mail non configuré, demande écrite ici :\n${text}`);
    return NextResponse.json({ ok: true, ref });
  }

  return NextResponse.json({ error: 'not_configured' }, { status: 503 });
}
