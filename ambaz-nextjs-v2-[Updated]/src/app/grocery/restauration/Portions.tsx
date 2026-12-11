'use client';

import { useState } from 'react';

export function Portions() {
  const [covers, setCovers] = useState('');
  const [grams, setGrams] = useState('');
  const count = Number(covers);
  const weight = Number(grams.replace(',', '.'));
  const kg = (count * weight) / 1000;
  const valid = Number.isSafeInteger(count) && count > 0 && weight > 0 && Number.isFinite(kg);
  return (
    <div className="portions draft-fields">
      <h2>Combien prévoir en cuisine ?</h2>
      <label>
        Nombre de couverts
        <input
          type="number"
          min="1"
          inputMode="numeric"
          value={covers}
          onChange={(e) => setCovers(e.target.value)}
        />
      </label>
      <label>
        Grammes par portion
        <input
          type="text"
          inputMode="decimal"
          value={grams}
          onChange={(e) => setGrams(e.target.value)}
        />
      </label>
      <output aria-live="polite">
        {valid
          ? 'Besoin brut • ' + kg.toLocaleString('fr-FR', { maximumSignificantDigits: 8 }) + ' kg'
          : covers && grams
            ? 'Indiquez un nombre entier de couverts et un poids positif.'
            : 'Saisissez les deux valeurs pour estimer le poids total avant déduction du stock.'}
      </output>
    </div>
  );
}
