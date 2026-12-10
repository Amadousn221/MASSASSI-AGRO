import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { localServerClient, privateResponse as response } from '@/lib/auth/local-server';

export const dynamic = 'force-dynamic';
const areas = ['operations', 'finance', 'admin'] as const;

// This is only an authorization probe. No business data or write operations.
export async function GET(request: Request) {
  const config = getLocalAuthConfig();
  if (!config) return response({ status: 'unavailable' }, 503);
  try {
    const area = new URL(request.url).searchParams.get('area');
    if (!areas.some((value) => value === area)) return response({ status: 'invalid' }, 400);
    const supabase = await localServerClient(config);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user || user.is_anonymous) return response({ status: 'unauthenticated' }, 401);
    // Supabase verifies the session; RLS independently requires AAL2, the active
    // profile, the current role and the user's own identity on every query.
    const { data, error } = await supabase.from('staff_access').select('role').eq('role', area).maybeSingle();
    if (error) return response({ status: 'unavailable' }, 503);
    if (!data) return response({ status: 'forbidden' }, 403);
    return response({ status: 'authorized', area }, 200);
  } catch {
    return response({ status: 'unavailable' }, 503);
  }
}
