'use client';
import { useState, useRef } from 'react';
export function Draft({ supplier, product }: { supplier: boolean; product: string }) {
  const [kind, setKind] = useState(supplier ? 'Offre fournisseur' : 'Demande d’achat');
  const [message, setMessage] = useState(product);
  const [zone, setZone] = useState('');
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState(false);
  const fallback = useRef<HTMLTextAreaElement>(null);
  const text = [kind, message.trim(), zone.trim() && 'Secteur • ' + zone.trim()]
    .filter(Boolean)
    .join('\n');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Brouillon copié. Aucun envoi effectué.');
    } catch {
      setManual(true);
      setStatus('Sélectionnez le texte ci-dessous pour le copier.');
      requestAnimationFrame(() => fallback.current?.select());
    }
  }
  return (
    <div
      className="draft-fields"
      onChange={() => {
        setStatus('');
        setManual(false);
      }}
    >
      <label>
        Objet
        <select value={kind} onChange={(e) => setKind(e.target.value)}>
          <option>Demande d’achat</option>
          <option>Offre fournisseur</option>
          <option>Partenariat</option>
        </select>
      </label>
      <label>
        Produits, volumes et précisions
        <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <label>
        Secteur ou localité
        <input value={zone} onChange={(e) => setZone(e.target.value)} />
      </label>
      <button className="field-btn" disabled={!message.trim()} type="button" onClick={copy}>
        Copier mon brouillon
      </button>
      <p role="status">{status}</p>
      {manual && <textarea ref={fallback} aria-label="Brouillon à copier" readOnly value={text} />}
    </div>
  );
}
