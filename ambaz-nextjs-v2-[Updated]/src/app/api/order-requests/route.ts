import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { orderRequestsEnabled } from '@/lib/orders/local-config';
import { localServerClient, privateResponse as response } from '@/lib/auth/local-server';

export const dynamic = 'force-dynamic';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const fields = 'id,customer_id,created_by,request_key,request_items,snapshot_items,estimated_subtotal_xof,currency,status,created_at';
type Item = { packaging_id: string; quantity: number; expected_amount_xof: number | null };
function normalizeItems(value: unknown): Item[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 50) return null;
  const items: Item[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object' || Object.keys(item).length !== 3 ||
      typeof item.packaging_id !== 'string' || !uuid.test(item.packaging_id) ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 999 ||
      !(item.expected_amount_xof === null || (Number.isSafeInteger(item.expected_amount_xof) && item.expected_amount_xof > 0 && item.expected_amount_xof <= 1000000000))) return null;
    items.push({packaging_id:item.packaging_id,quantity:item.quantity,expected_amount_xof:item.expected_amount_xof});
  }
  if (new Set(items.map(item=>item.packaging_id)).size !== items.length) return null;
  return items.sort((a,b)=>a.packaging_id.localeCompare(b.packaging_id));
}
function config() {
  return orderRequestsEnabled() ? getLocalAuthConfig() : null;
}

export async function GET(request: Request) {
  const cfg = config();
  if (!cfg) return response({status:'unavailable'},503);
  try {
    const client = await localServerClient(cfg);
    const auth = await client.auth.getUser();
    if (auth.error || !auth.data.user || auth.data.user.is_anonymous) return response({status:'unauthenticated'},401);
    const customer = new URL(request.url).searchParams.get('customer');
    if (!customer || !uuid.test(customer)) return response({status:'invalid'},400);
    const membership = await client.from('customers').select('id').eq('id',customer).maybeSingle();
    if (membership.error) return response({status:'unavailable'},503);
    if (!membership.data) return response({status:'forbidden'},403);
    const result = await client.from('order_requests').select(fields).eq('customer_id',customer).order('created_at',{ascending:false}).order('id').limit(50);
    if (result.error) return response({status:'unavailable'},503);
    return response({requests:result.data},200);
  } catch { return response({status:'unavailable'},503); }
}

export async function POST(request: Request) {
  const cfg = config();
  if (!cfg) return response({status:'unavailable'},503);
  if (request.headers.get('origin') !== cfg.origin) return response({status:'forbidden'},403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return response({status:'invalid'},415);
  try {
    const client = await localServerClient(cfg);
    const auth = await client.auth.getUser();
    const user = auth.data.user;
    if (auth.error || !user || user.is_anonymous) return response({status:'unauthenticated'},401);
    const expectedActor = request.headers.get('x-massassi-actor');
    if (expectedActor && expectedActor !== user.id) return response({status:'forbidden'},403);
    const raw = await request.text();
    if (raw.length > 32768) return response({status:'invalid'},413);
    let body;
    try { body=JSON.parse(raw); } catch { return response({status:'invalid'},400); }
    if (!body || typeof body !== 'object' || Object.keys(body).length !== 3 ||
      typeof body.customer_id !== 'string' || !uuid.test(body.customer_id) ||
      typeof body.request_key !== 'string' || !uuid.test(body.request_key)) return response({status:'invalid'},400);
    const items = normalizeItems(body.request_items);
    if (!items) return response({status:'invalid'},400);
    const membership = await client.from('customers').select('id').eq('id',body.customer_id).maybeSingle();
    if (membership.error) return response({status:'unavailable'},503);
    if (!membership.data) return response({status:'forbidden'},403);
    const existing = () => client.from('order_requests').select(fields).eq('customer_id',body.customer_id).eq('created_by',user.id).eq('request_key',body.request_key).maybeSingle();
    const replay = (row: {request_items:unknown}) =>
      JSON.stringify(normalizeItems(row.request_items)) === JSON.stringify(items) ?
      response({request:row,replayed:true},200) : response({status:'idempotency_conflict'},409);
    const previous = await existing();
    if (previous.error) return response({status:'unavailable'},503);
    if (previous.data) return replay(previous.data);
    const result = await client.from('order_requests').insert({customer_id:body.customer_id,request_key:body.request_key,request_items:items}).select(fields).single();
    if (!result.error && result.data) return response({request:result.data,replayed:false},201);
    // A parallel attempt may have committed while this request was being validated.
    const raced = await existing();
    if (!raced.error && raced.data) return replay(raced.data);
    if (result.error?.code === '42501') return response({status:'forbidden'},403);
    if (result.error?.code === '22023') return response({status:'catalogue_changed'},409);
    return response({status:'unavailable'},503);
  } catch { return response({status:'unavailable'},503); }
}
