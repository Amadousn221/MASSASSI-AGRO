import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { catalogueMode } from '@/lib/catalogue/read';

export function orderRequestsEnabled() {
  return process.env.MASSASSI_ORDER_REQUESTS_ENABLED === '1' &&
    Boolean(getLocalAuthConfig()) && catalogueMode() === 'supabase';
}
