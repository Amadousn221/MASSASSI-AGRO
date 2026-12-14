'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuoteStore } from '@/store/quoteStore';

/* Remplace compte, favoris et panier du thème : le parcours MASSASSI-AGRO passe par la demande de devis. */
export function QuoteHeaderLink() {
  const [ready, setReady] = useState(false);
  const count = useQuoteStore((s) => s.lines.length);
  useEffect(() => setReady(true), []);
  const n = ready ? count : 0;

  return (
    <Link
      href="/#devis"
      className="hm-btn hm-btn-ghost mh-quote"
      aria-label={n > 0 ? `Demande de devis, ${n} produit${n > 1 ? 's' : ''}` : 'Demande de devis'}
    >
      Devis
      {n > 0 && <span className="mh-quote-count" aria-hidden="true">{n}</span>}
    </Link>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="mh-wordmark" aria-label="MASSASSI-AGRO, accueil">
      MASSASSI-AGRO
    </Link>
  );
}
