'use client';

import { create } from 'zustand';

export type DraftItem = {
  packaging_id: string;
  quantity: number;
  expected_amount_xof: number | null;
  slug: string;
  name: string;
  label: string;
};
export type RequestPayload = {
  customer_id: string;
  request_key: string;
  request_items: Pick<DraftItem,'packaging_id'|'quantity'|'expected_amount_xof'>[];
};
export type PendingRequest = { actor: string; payload: RequestPayload };
const storageKey = 'massassi-pending-request-v1';

// Only the pending request is retained per tab for safe network retries.
// No session token, password, or customer name is persisted.
export function loadPending(): PendingRequest | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const pending = JSON.parse(raw) as PendingRequest;
    if (!pending.actor || !pending.payload?.request_key || !Array.isArray(pending.payload.request_items)) return null;
    return pending;
  } catch { return null; }
}
export function savePending(value: PendingRequest) {
  sessionStorage.setItem(storageKey, JSON.stringify(value));
}
export function clearPending() { sessionStorage.removeItem(storageKey); }

type State = {
  items: DraftItem[];
  add: (item: DraftItem) => boolean;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};
export const useProfessionalCart = create<State>((set,get) => ({
  items: [],
  add: item => {
    if (loadPending() || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 999) return false;
    const items = get().items;
    const existing = items.find(x=>x.packaging_id===item.packaging_id);
    if (existing && (existing.expected_amount_xof !== item.expected_amount_xof || existing.quantity + item.quantity > 999)) return false;
    if (!existing && items.length >= 50) return false;
    set({items:existing ? items.map(x=>x.packaging_id===item.packaging_id?{...x,quantity:x.quantity+item.quantity}:x) : [...items,item]});
    return true;
  },
  remove:id=>{ if (!loadPending()) set({items:get().items.filter(x=>x.packaging_id!==id)}); },
  setQuantity:(id,quantity)=>{ if (!loadPending() && Number.isInteger(quantity) && quantity>=1 && quantity<=999) set({items:get().items.map(x=>x.packaging_id===id?{...x,quantity}:x)}); },
  clear:()=>set({items:[]}),
}));
