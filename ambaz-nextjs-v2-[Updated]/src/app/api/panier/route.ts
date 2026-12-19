import { NextRequest, NextResponse } from 'next/server';
import { getAgroCatalog } from '@/lib/massassi/catalog';
import { priceCart } from '@/lib/massassi/cart-pricing';

/* Revalidation du panier : renvoie prix, libellés, lignes indisponibles et règles non respectées.
   Lecture seule, aucune donnée personnelle. */
export async function POST(req: NextRequest) {
  let body: { lines?: { variantId: string; qty: number }[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const lines = Array.isArray(body.lines) ? body.lines.slice(0, 60) : [];
  const cart = priceCart(lines, getAgroCatalog());
  return NextResponse.json(cart, { headers: { 'Cache-Control': 'no-store' } });
}
