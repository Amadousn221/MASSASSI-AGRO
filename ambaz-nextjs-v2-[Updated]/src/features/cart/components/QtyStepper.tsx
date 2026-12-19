'use client';

import { useEffect, useState } from 'react';
import { MAX_QTY } from '@/lib/massassi/order-rules';

/* Sélecteur de quantité du template (− valeur +), avec saisie directe pour les grosses quantités. */
export function QtyStepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = (raw: string) => {
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 1 && n <= MAX_QTY) onChange(n);
  };

  return (
    <div className="cp-qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="Diminuer la quantité">−</button>
      <input
        inputMode="numeric"
        pattern="[0-9]*"
        value={text}
        aria-label={`${label}, quantité`}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setText(v); commit(v); }}
        onBlur={() => setText(String(value))}
      />
      <button type="button" onClick={() => onChange(Math.min(MAX_QTY, value + 1))} disabled={value >= MAX_QTY} aria-label="Augmenter la quantité">+</button>
    </div>
  );
}
