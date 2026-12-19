'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuoteStore, type QuoteLine } from '@/store/quoteStore';
import type { PricedCart } from '@/lib/massassi/cart-pricing';

export type CartCheck =
  | { status: 'idle' | 'loading'; cart: PricedCart | null }
  | { status: 'ok'; cart: PricedCart }
  | { status: 'error'; cart: PricedCart | null };

/* Revalide le panier côté serveur (prix, disponibilité, minimums) à chaque changement de lignes.
   Les prix enregistrés dans le navigateur sont alignés sur le catalogue. */
export function useCartCheck(lines: QuoteLine[], enabled = true): CartCheck {
  const syncPrices = useQuoteStore((s) => s.syncPrices);
  const [state, setState] = useState<CartCheck>({ status: 'idle', cart: null });
  const key = useMemo(() => JSON.stringify(lines.map((l) => [l.variantId, l.qty])), [lines]);

  useEffect(() => {
    if (!enabled || lines.length === 0) {
      setState({ status: 'idle', cart: null });
      return;
    }
    const ctrl = new AbortController();
    setState((s) => ({ status: 'loading', cart: s.cart }));
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/panier', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lines: lines.map(({ variantId, qty }) => ({ variantId, qty })) }),
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const cart = (await res.json()) as PricedCart;
        syncPrices(Object.fromEntries(cart.lines.map((l) => [l.variantId, l.price])));
        setState({ status: 'ok', cart });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setState((s) => ({ status: 'error', cart: s.cart }));
      }
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return state;
}
