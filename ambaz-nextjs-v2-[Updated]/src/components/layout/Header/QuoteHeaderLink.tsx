'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuoteStore } from '@/store/quoteStore';

/* Le panier MASSASSI-AGRO ouvre la liste de commande utilisée par les produits. */
export function QuoteHeaderLink() {
  const english = (usePathname() ?? '').startsWith('/en');
  const [ready, setReady] = useState(false);
  const count = useQuoteStore((s) => s.lines.length);
  const openDrawer = useQuoteStore((s) => s.openDrawer);
  useEffect(() => setReady(true), []);
  const n = ready ? count : 0;

  return (
    <button
      type="button"
      onClick={openDrawer}
      className="mh-quote-cart"
      aria-label={english ? (n > 0 ? `Basket, ${n} item${n > 1 ? 's' : ''}` : 'Empty basket') : (n > 0 ? `Panier, ${n} produit${n > 1 ? 's' : ''}` : 'Panier vide')}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24" aria-hidden="true">
        <path d="M9 6h6a3 3 0 0 0-6 0Zm-2 0a5 5 0 0 1 10 0h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3ZM5 8v12h14V8H5Zm4 2a3 3 0 0 0 6 0h2a5 5 0 0 1-10 0h2Z" />
      </svg>
      <span className="mh-quote-count" aria-hidden="true">{n}</span>
    </button>
  );
}

export function Wordmark({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="mh-wordmark" aria-label={href === '/en' ? 'MASSASSI-AGRO, home' : 'MASSASSI-AGRO, accueil'}>
      <Image src="/massassi/editorial/massassi-logo-horizontal.png" alt="MASSASSI-AGRO" width={271} height={55} priority className="mh-logo-image" />
    </Link>
  );
}
