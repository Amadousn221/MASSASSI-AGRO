'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/* Liste de demande de devis : une ligne par conditionnement (variante). */
export interface QuoteLine {
  variantId: string;
  productId: string;
  name: string;
  pack: string;
  price: number;
  qty: number;
}

interface QuoteState {
  lines: QuoteLine[];
  /* Ajoute la ligne ou remplace sa quantité si elle existe déjà. */
  setLine: (line: QuoteLine) => void;
  /* Ajoute la ligne seulement si elle n'existe pas. Renvoie true si ajoutée. */
  addIfMissing: (line: QuoteLine) => boolean;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
}

export const MAX_QTY = 9999;
const clampQty = (q: number) => Math.min(MAX_QTY, Math.max(1, Math.round(q) || 1));

export const useQuoteStore = create<QuoteState>()(
  persist(
    (set, get) => ({
      lines: [],
      setLine: (line) =>
        set((s) => {
          const next = { ...line, qty: clampQty(line.qty) };
          const exists = s.lines.some((l) => l.variantId === line.variantId);
          return { lines: exists ? s.lines.map((l) => (l.variantId === line.variantId ? next : l)) : [...s.lines, next] };
        }),
      addIfMissing: (line) => {
        if (get().lines.some((l) => l.variantId === line.variantId)) return false;
        set((s) => ({ lines: [...s.lines, { ...line, qty: clampQty(line.qty) }] }));
        return true;
      },
      setQty: (variantId, qty) =>
        set((s) => ({ lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, qty: clampQty(qty) } : l)) })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'massassi-devis', version: 1 },
  ),
);

export const quoteTotal = (lines: QuoteLine[]) => lines.reduce((sum, l) => sum + l.price * l.qty, 0);
