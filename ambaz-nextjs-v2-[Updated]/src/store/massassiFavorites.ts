'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FavoriteProduct = { id: string; slug: string; name: string; image: string; category: string; price: number };
type FavoriteState = { items: FavoriteProduct[]; toggle: (product: FavoriteProduct) => void; remove: (id: string) => void };

export const useMassassiFavorites = create<FavoriteState>()(persist((set) => ({
  items: [],
  toggle: (product) => set((state) => ({ items: state.items.some((item) => item.id === product.id) ? state.items.filter((item) => item.id !== product.id) : [...state.items, product] })),
  remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
}), { name: 'massassi-favorites', version: 1 }));
