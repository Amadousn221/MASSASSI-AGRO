import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { localServerClient, privateResponse as response } from '@/lib/auth/local-server';

export const dynamic = 'force-dynamic';
type Client = Awaited<ReturnType<typeof localServerClient>>;

async function state(client: Client) {
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user || user.is_anonymous) return response({ status: 'unauthenticated' }, 401);
  const profile = await client.from('profiles').select('id').eq('id', user.id).maybeSingle();
  if (profile.error) return response({ status: 'unavailable' }, 503);
  if (!profile.data) return response({ status: 'forbidden' }, 403);
  const level = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (level.error) return response({ status: 'unavailable' }, 503);
  const factors = await client.auth.mfa.listFactors();
  if (factors.error) return response({ status: 'unavailable' }, 503);
  // The local pilot supports a single previously verified TOTP factor only.
  if (factors.data.totp.length !== 1) return response({ status: 'forbidden' }, 403);
  if (level.data.currentLevel !== 'aal2') return response({ status: 'mfa_required' }, 202);
  if (level.data.nextLevel !== 'aal2') return response({ status: 'forbidden' }, 403);
  // AAL2, identity and active role are independently enforced by SQL.
  const result = await client.from('staff_access').select('role').order('role');
  if (result.error) return response({ status: 'unavailable' }, 503);
  if (!result.data?.length) return response({ status: 'forbidden' }, 403);
  return response({ status: 'authenticated', roles: result.data.map(row => row.role) }, 200);
}

export async function GET() {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  try { return await state(await localServerClient(config)); }
  catch { return response({ status: 'unavailable' }, 503); }
}

export async function POST(request: Request) {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  if (request.headers.get('origin') !== config.origin) return response({ status: 'forbidden' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return response({ status: 'invalid' }, 415);
  try {
    const raw = await request.text();
    if (raw.length > 8192) return response({ status: 'invalid' }, 413);
    let body;
    try { body = JSON.parse(raw); } catch { return response({ status: 'invalid' }, 400); }
    const client = await localServerClient(config);
    if (body?.action === 'password') {
      if (typeof body.email !== 'string' || body.email.length > 254 || !body.email.includes('@') ||
          typeof body.password !== 'string' || !body.password || body.password.length > 1024) {
        return response({ status: 'invalid' }, 400);
      }
      const { error } = await client.auth.signInWithPassword({ email: body.email.trim(), password: body.password });
      if (error) return response({ status: 'unauthenticated' }, 401);
      const result = await state(client);
      if (result.status !== 200 && result.status !== 202) await client.auth.signOut({ scope: 'local' });
      return result;
    }
    if (body?.action === 'totp') {
      if (typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) return response({ status: 'invalid' }, 400);
      const pending = await state(client);
      if (pending.status !== 202) return pending;
      const factors = await client.auth.mfa.listFactors();
      if (factors.error || factors.data.totp.length !== 1) return response({ status: 'forbidden' }, 403);
      const verified = await client.auth.mfa.challengeAndVerify({ factorId: factors.data.totp[0].id, code: body.code });
      if (verified.error) return response({ status: 'invalid_code' }, 401);
      const result = await state(client);
      if (result.status !== 200) await client.auth.signOut({ scope: 'local' });
      return result;
    }
    return response({ status: 'invalid' }, 400);
  } catch { return response({ status: 'unavailable' }, 503); }
}

export async function DELETE(request: Request) {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  if (request.headers.get('origin') !== config.origin) return response({ status: 'forbidden' }, 403);
  try {
    const client = await localServerClient(config);
    const { error } = await client.auth.signOut({ scope: 'local' });
    return error ? response({ status: 'unavailable' }, 503) : response({ status: 'signed_out' }, 200);
  } catch { return response({ status: 'unavailable' }, 503); }
}
