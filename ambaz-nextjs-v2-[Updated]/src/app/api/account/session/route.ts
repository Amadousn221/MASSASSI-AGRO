import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function response(body: object, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie' },
  });
}

export async function GET() {
  const url = process.env.SUPABASE_LOCAL_URL;
  const key = process.env.SUPABASE_LOCAL_PUBLISHABLE_KEY;
  if (!url || !key || !key.startsWith('sb_publishable_')) {
    return response({ status: 'unavailable' }, 503);
  }
  try {
    const endpoint = new URL(url);
    // DEV-03 candidate: only a local Supabase instance; no remote credentials.
    if (endpoint.origin !== 'http://127.0.0.1:54321' || endpoint.href !== endpoint.origin + '/') {
      return response({ status: 'unavailable' }, 503);
    }
    const jar = await cookies();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (values) => {
          values.forEach(({ name, value, options }) => {
            jar.set(name, value, { ...options, httpOnly: true, sameSite: 'lax', path: '/' });
          });
        },
      },
    });
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user || user.is_anonymous) {
      return response({ status: 'unauthenticated' }, 401);
    }
    const { data: profile, error: profileError } = await supabase
      .from('profiles').select('id').eq('id', user.id).maybeSingle();
    if (profileError) return response({ status: 'unavailable' }, 503);
    if (!profile) return response({ status: 'forbidden' }, 403);
    const { data: customers, error: customerError } = await supabase
      .from('customers').select('id,business_name,segment').order('id');
    if (customerError) return response({ status: 'unavailable' }, 503);
    if (!customers?.length) return response({ status: 'forbidden' }, 403);
    // RLS owns the customer filtering. Never accept a user or company ID from the caller.
    return response({ status: 'authenticated', customers }, 200);
  } catch {
    return response({ status: 'unavailable' }, 503);
  }
}
