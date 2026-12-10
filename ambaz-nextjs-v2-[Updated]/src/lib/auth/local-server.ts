import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getLocalAuthConfig } from './local-config';

export function privateResponse(body: object, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store, max-age=0', Vary: 'Cookie' },
  });
}

export async function localServerClient(config: NonNullable<ReturnType<typeof getLocalAuthConfig>>) {
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        values.forEach(({ name, value, options }) => {
          jar.set(name, value, { ...options, httpOnly: true, sameSite: 'lax', path: '/', secure: false });
        });
      },
    },
  });
}
