import { localServerClient as client, privateResponse as response } from '@/lib/auth/local-server';
import { getLocalAuthConfig } from '@/lib/auth/local-config';

export const dynamic = 'force-dynamic';

async function account(supabase: Awaited<ReturnType<typeof client>>) {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user || user.is_anonymous) return response({ status: 'unauthenticated' }, 401);
  const { data: profile, error: profileError } = await supabase
    .from('profiles').select('id').eq('id', user.id).maybeSingle();
  if (profileError) return response({ status: 'unavailable' }, 503);
  if (!profile) return response({ status: 'forbidden' }, 403);
  const { data: customers, error: customerError } = await supabase
    .from('customers').select('id,business_name,segment').order('id');
  if (customerError) return response({ status: 'unavailable' }, 503);
  if (!customers?.length) return response({ status: 'forbidden' }, 403);
  return response({ status: 'authenticated', user_id: user.id, customers }, 200);
}

export async function GET() {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  try {
    return await account(await client(config));
  } catch {
    return response({ status: 'unavailable' }, 503);
  }
}

export async function POST(request: Request) {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  if (request.headers.get('origin') !== config.origin) return response({ status: 'forbidden' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return response({ status: 'invalid' }, 415);
  try {
    const raw = await request.text();
    if (raw.length > 8192) return response({ status: 'invalid' }, 413);
    const body = JSON.parse(raw);
    if (!body || typeof body.email !== 'string' || typeof body.password !== 'string' ||
        body.email.length > 254 || !body.email.includes('@') ||
        !body.password || body.password.length > 1024) return response({ status: 'invalid' }, 400);
    const supabase = await client(config);
    const { error } = await supabase.auth.signInWithPassword({ email: body.email.trim(), password: body.password });
    if (error) return response({ status: 'unauthenticated' }, 401);
    const result = await account(supabase);
    if (result.status !== 200) await supabase.auth.signOut({ scope: 'local' });
    return result;
  } catch {
    return response({ status: 'unavailable' }, 503);
  }
}

export async function DELETE(request: Request) {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  if (request.headers.get('origin') !== config.origin) return response({ status: 'forbidden' }, 403);
  try {
    const supabase = await client(config);
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) return response({ status: 'unavailable' }, 503);
    return response({ status: 'signed_out' }, 200);
  } catch {
    return response({ status: 'unavailable' }, 503);
  }
}
