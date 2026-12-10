// Server-only configuration; intentionally limited to the isolated DEV-03 stack.
export function getLocalAuthConfig() {
  const url = process.env.SUPABASE_LOCAL_URL;
  const key = process.env.SUPABASE_LOCAL_PUBLISHABLE_KEY;
  const origin = process.env.MASSASSI_LOCAL_APP_ORIGIN ?? 'http://127.0.0.1:3000';
  if (!url || !key?.startsWith('sb_publishable_')) return null;
  try {
    const endpoint = new URL(url);
    const app = new URL(origin);
    if (endpoint.href !== 'http://127.0.0.1:54321/' ||
        app.hostname !== '127.0.0.1' || app.protocol !== 'http:' ||
        app.href !== app.origin + '/' || !app.port) return null;
    return { url, key, origin: app.origin };
  } catch {
    return null;
  }
}
