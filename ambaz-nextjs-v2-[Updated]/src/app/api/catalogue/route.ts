import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { getLocalAuthConfig } from '@/lib/auth/local-config';

export const dynamic = 'force-dynamic';

function response(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function GET(request: Request) {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  const params = new URL(request.url).searchParams;
  const slug = params.get('slug');
  const category = params.get('category');
  const page = Number(params.get('page') ?? '1');
  const limit = Number(params.get('limit') ?? '24');
  if ((slug !== null && (slug.length > 160 || !slugPattern.test(slug))) ||
      (category !== null && (category.length > 120 || !slugPattern.test(category))) ||
      !Number.isSafeInteger(page) || page < 1 || page > 10000 ||
      !Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
    return response({ status: 'invalid' }, 400);
  }
  try {
    // Deliberately anonymous even when the caller has a session cookie.
    // Published fields only; no privileged key and no demo fallback.
    const client = createClient(config.url, config.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    let query = client.from('catalog_products').select(
      'id,sku,slug,name,public_description,catalog_categories!inner(slug,name),catalog_packagings(id,code,label,unit_code,quantity,availability,catalog_prices(amount_xof,currency,valid_from,valid_until))',
      { count: 'exact' },
    );
    if (slug) query = query.eq('slug', slug);
    if (category) query = query.eq('catalog_categories.slug', category);
    const { data, count, error } = await query
      .order('name').order('id')
      .range((page - 1) * limit, page * limit - 1)
      .abortSignal(AbortSignal.timeout(10000));
    if (error || !data || count === null) return response({ status: 'unavailable' }, 503);
    if (slug && data.length === 0) return response({ status: 'not_found' }, 404);
    return response({ source: 'supabase', products: data, pagination: { page, limit, total: count } });
  } catch {
    return response({ status: 'unavailable' }, 503);
  }
}
