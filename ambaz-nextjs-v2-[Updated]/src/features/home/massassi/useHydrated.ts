'use client';

import { useEffect, useState } from 'react';
import { useQuoteStore, type QuoteLine } from '@/store/quoteStore';

/* La liste de devis vit dans le localStorage : on ne l'affiche qu'après le montage,
   pour que le rendu serveur et le premier rendu client soient identiques. */
export function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

const EMPTY: QuoteLine[] = [];

export function useQuoteLines(): QuoteLine[] {
  const ready = useHydrated();
  const lines = useQuoteStore((s) => s.lines);
  return ready ? lines : EMPTY;
}
