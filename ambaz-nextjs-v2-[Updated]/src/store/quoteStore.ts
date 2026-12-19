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
  image?: string;
  slug?: string;
}

interface QuoteState {
  lines: QuoteLine[];
  orderNote: string;
  transportNote: string;
  couponCode: string;
  /* Modalité de transport choisie : 'retrait' | 'transport' | '' (non choisie). Le lieu de livraison est transportNote. */
  fulfilment: string;
  setFulfilment: (value: string) => void;
  /* Aligne les prix enregistrés sur le catalogue serveur. */
  syncPrices: (prices: Record<string, number>) => void;
  setOrderNote: (value: string) => void;
  setTransportNote: (value: string) => void;
  setCouponCode: (value: string) => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addLine: (line: QuoteLine) => void;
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
      orderNote: '',
      transportNote: '',
      couponCode: '',
      fulfilment: '',
      setFulfilment: (value) => set({ fulfilment: value }),
      syncPrices: (prices) => set((s) => s.lines.some((l) => prices[l.variantId] != null && prices[l.variantId] !== l.price)
        ? { lines: s.lines.map((l) => (prices[l.variantId] != null ? { ...l, price: prices[l.variantId] } : l)) }
        : s),
      setOrderNote: (value) => set({ orderNote: value.slice(0, 1000) }),
      setTransportNote: (value) => set({ transportNote: value.slice(0, 500) }),
      setCouponCode: (value) => set({ couponCode: value.slice(0, 80) }),
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      addLine: (line) => set((s) => {
        const existing = s.lines.find((item) => item.variantId === line.variantId);
        const lines = existing
          ? s.lines.map((item) => item.variantId === line.variantId ? { ...item, qty: clampQty(item.qty + line.qty), image: line.image ?? item.image, slug: line.slug ?? item.slug } : item)
          : [...s.lines, { ...line, qty: clampQty(line.qty) }];
        return { lines, isDrawerOpen: true };
      }),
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
      clear: () => set({ lines: [], orderNote: '', transportNote: '', couponCode: '', fulfilment: '' }),
    }),
    { name: 'massassi-devis', version: 1, partialize: (state) => ({ lines: state.lines, orderNote: state.orderNote, transportNote: state.transportNote, couponCode: state.couponCode, fulfilment: state.fulfilment }) },
  ),
);

export const quoteTotal = (lines: QuoteLine[]) => lines.reduce((sum, l) => sum + l.price * l.qty, 0);
