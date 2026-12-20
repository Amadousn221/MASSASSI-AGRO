import { NextResponse } from 'next/server';
import { catalogueState, loadCatalogue } from '@/lib/massassi/catalogue/source';
import { WordPressError } from '@/lib/massassi/wordpress/client';

/* Catalogue public. Désactivé tant que CATALOGUE_SOURCE n'est pas « wordpress » (404). Champs publics uniquement. */
export const dynamic = 'force-dynamic';

export async function GET() {
  const state = catalogueState();
  if (state === 'disabled') return NextResponse.json({ error: 'catalogue_disabled' }, { status: 404 });
  if (state === 'unconfigured') return NextResponse.json({ error: 'catalogue_unavailable' }, { status: 503, headers: { 'Retry-After': '60' } });
  try {
    const c = await loadCatalogue();
    return NextResponse.json({ items: c.items, categories: c.categories, total: c.items.length }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' } });
  } catch (e) {
    const retry = e instanceof WordPressError && e.retryable;
    return NextResponse.json({ error: 'catalogue_unavailable' }, { status: retry ? 503 : 502, headers: { 'Retry-After': '60' } });
  }
}
