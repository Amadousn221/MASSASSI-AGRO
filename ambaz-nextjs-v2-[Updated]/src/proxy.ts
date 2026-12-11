import { NextResponse, type NextRequest } from 'next/server';

// Exposure guard for the current preview; authorization remains in route handlers and RLS.
const pages = new Set([
  '/grocery/services', '/grocery/commande', '/grocery/devis', '/grocery/conditions-commande', '/massassi/notre-role.webp', '/massassi/nos-engagements.webp',
  '/grocery/professionnels', '/grocery/restauration', '/grocery/livraison', '/grocery/faq', '/grocery/mentions-legales', '/grocery/privacy-policy', '/grocery/terms-of-service', '/grocery/cookies',
  '/', '/home/grocery-shop', '/grocery/about', '/grocery/contact', '/grocery/partners', '/grocery/blog', '/grocery/recruitment',
  '/grocery/shop', '/staff/operations', '/staff/logistics', '/staff/finance', '/order-offer', '/cart', '/checkout', '/login', '/register', '/reset-password',
  '/robots.txt', '/favicon.ico', '/manifest.webmanifest', '/massassi-sw.js', '/pwa-icon/180', '/pwa-icon/192', '/pwa-icon/512',
]);
const apis = new Set([
  '/api/grocery-products', '/api/grocery-search', '/api/account/session',
  '/api/staff/access', '/api/staff/session', '/api/catalogue', '/api/order-requests', '/api/staff/procurement', '/api/order-confirmations', '/api/staff/logistics', '/api/staff/finance',
]);
const assetDirectories = new Set([
  'active-wear','backpack','basketball','boutique-fashion','car-accessories','coffee',
  'craft-and-decore','electronics store','elegant-fashion','fashion-03','fashion-04',
  'fashion','footwear','furniture','glasses','grocery-shop','headphones','jewelry-2',
  'jewelry','lipstain','megastore','nutrition','pet-food','phone-case','pizza',
  'plant-and-garden','plumbing-supplies','pod','popup','single -product',
  'skin-care','smart-watches','sneaker','socks','toys',
]);

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/$/, '') || '/';
  // Preview and photograph are local-development only.
  if (process.env.NODE_ENV === 'development' && ['127.0.0.1','localhost'].includes(request.nextUrl.hostname) && /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(request.headers.get('host') ?? '') &&
      (pathname === '/grocery/design-home-v2' || pathname === '/massassi/heroHomeM.jpg')) {
    const response = NextResponse.next();
    response.headers.set('Cache-Control','no-store');
    response.headers.set('X-Robots-Tag','noindex, nofollow');
    return response;
  }
  if (pages.has(pathname) || apis.has(pathname) ||
      /^\/grocery\/product\/[a-zA-Z0-9_-]+$/.test(pathname) ||
      /^\/api\/grocery-products\/[a-zA-Z0-9_-]+$/.test(pathname)) {
    const response=NextResponse.next();
    if(pathname.startsWith('/staff/')||pathname.startsWith('/api/')||['/cart','/checkout','/login','/register','/reset-password','/order-offer'].includes(pathname))response.headers.set('Cache-Control','private, no-store, max-age=0');
    return response;
  }
  // Keep template assets intact. This is a route exposure restriction, not removal of assets.
  if (pathname.startsWith('/_next/static/') || pathname === '/_next/image' ||
      pathname.startsWith('/_next/webpack-hmr')) return NextResponse.next();
  let decoded = '';
  try { decoded = decodeURIComponent(pathname); } catch { /* refuse malformed paths */ }
  if (assetDirectories.has(decoded.split('/')[1]) &&
      /\.(webp|png|jpe?g|gif|svg|avif|ico|woff2?|ttf|mp4)$/i.test(decoded) &&
      !decoded.includes('..') && !decoded.includes('\\')) return NextResponse.next();
  return new NextResponse('Page indisponible', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}

export const config = { matcher: '/:path*' };
