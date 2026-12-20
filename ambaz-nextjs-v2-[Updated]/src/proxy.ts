import { NextResponse, type NextRequest } from 'next/server';

/*
  Catalogue WordPress : tant que CATALOGUE_SOURCE n'est pas « wordpress », /catalogue répond par un vrai 404.
  (Sans cela, le loading.tsx global ferait partir la réponse en 200 avec un contenu 404.)
  Ne concerne que /catalogue ; aucune autre route n'est touchée.
*/
export function proxy(request: NextRequest) {
  if (process.env.CATALOGUE_SOURCE === 'wordpress') return NextResponse.next();
  return NextResponse.rewrite(new URL('/_catalogue-disabled', request.url));
}

export const config = { matcher: ['/catalogue', '/catalogue/:path*'] };
