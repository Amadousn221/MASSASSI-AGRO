'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { validateQuote, PROFILES, NEEDS, type FieldErrors, type QuoteFields } from '@/lib/massassi/quote';
import { useQuoteStore } from '@/store/quoteStore';
import { useQuoteLines } from './useHydrated';

const EMPTY: QuoteFields = { name: '', company: '', phone: '', email: '', profile: '', need: '', other: '', message: '' };
const ORDER: (keyof FieldErrors)[] = ['name', 'company', 'phone', 'email', 'profile', 'need', 'other', 'message'];

/* Profil choisi dans la section « Pour qui » → valeur du champ Activité */
const FROM_OFFER: Record<string, string> = { grossiste: 'grossiste', commercant: 'commercant', restauration: 'restaurant' };

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'done'; ref: string | null; phone: string }
  | { kind: 'error'; message: string; contact?: boolean };

export function QuoteForm() {
  const lines = useQuoteLines();
  const clear = useQuoteStore((s) => s.clear);
  const [f, setF] = useState<QuoteFields>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => { if (status.kind === 'done') doneRef.current?.focus(); }, [status.kind]);

  /* « Commander » dans le catalogue : le produit s'ajoute en texte au champ Message. */
  useEffect(() => {
    if (lines.length === 0) return;
    setF((prev) => {
      const add = lines
        .map((l) => `${l.name}, ${l.pack} : quantité à préciser`)
        .filter((t) => !prev.message.includes(t));
      if (add.length === 0) return prev;
      return { ...prev, message: [prev.message.trim(), ...add].filter(Boolean).join('\n') };
    });
    clear();
  }, [lines, clear]);

  /* « Demander un devis » dans la section « Pour qui » : pré-sélectionne l'activité. */
  useEffect(() => {
    const onProfile = (e: Event) => {
      const v = FROM_OFFER[(e as CustomEvent<string>).detail];
      if (v) setF((prev) => ({ ...prev, profile: v }));
    };
    window.addEventListener('devis:profile', onProfile);
    return () => window.removeEventListener('devis:profile', onProfile);
  }, []);

  /* Après une première tentative, les erreurs se mettent à jour pendant la saisie. */
  useEffect(() => {
    if (tried) setErrors(validateQuote(f, 0));
  }, [f, tried]);

  const set = (k: keyof QuoteFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  const fieldProps = (k: keyof QuoteFields) => ({
    id: `hm-f-${k}`,
    name: k,
    value: f[k],
    onChange: set(k),
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `hm-f-${k}-err` : undefined,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    const errs = validateQuote(f, 0);
    setErrors(errs);
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      document.getElementById(`hm-f-${first}`)?.focus();
      return;
    }

    setStatus({ kind: 'sending' });
    const website = (formRef.current?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
    try {
      const res = await fetch('/api/devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, lines: [], website, elapsed: Date.now() - startedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({ kind: 'done', ref: data.ref ?? null, phone: f.phone.trim() });
        setF(EMPTY);
        setTried(false);
        setErrors({});
        return;
      }
      if (res.status === 422 && data.errors) {
        setErrors(data.errors);
        setStatus({ kind: 'idle' });
        return;
      }
      if (res.status === 429) {
        setStatus({ kind: 'error', message: 'Plusieurs commandes viennent d’être envoyées depuis cette connexion. Réessayez dans 10 minutes.' });
        return;
      }
      if (res.status === 503) {
        setStatus({ kind: 'error', message: 'L’envoi en ligne n’est pas encore activé. Votre saisie est conservée : transmettez-la depuis la page Contact.', contact: true });
        return;
      }
      setStatus({ kind: 'error', message: 'La commande n’est pas partie. Votre saisie est conservée : réessayez dans un instant.', contact: true });
    } catch {
      setStatus({ kind: 'error', message: 'Pas de connexion au serveur. Vérifiez votre connexion internet, votre saisie est conservée.' });
    }
  };

  const sending = status.kind === 'sending';
  const err = (k: keyof FieldErrors) => errors[k] && <p id={`hm-f-${k}-err`} className="hm-error">{errors[k]}</p>;

  return (
    <section id="commande" className="m-section m-white" aria-labelledby="hm-quote-title" style={{ scrollMarginTop: 72 }}>
      <div className="container-main hm-quote">
        <div className="hm-quote-head">
          <p className="m-eyebrow" style={{ margin: 0 }}>Commande</p>
          <h2 id="hm-quote-title" className="m-h2">Passez votre commande</h2>
          <p className="m-lead">
            Nous vérifions la disponibilité, puis vous confirmons les prix, les
            conditionnements et les quantités.
          </p>
          <p className="hm-small">Vente en gros uniquement, avec un minimum de commande par produit. Enlèvement et transport à la charge de l&apos;acheteur.</p>
        </div>

        {status.kind === 'done' ? (
          <div ref={doneRef} className="hm-done" tabIndex={-1} role="status">
            <h3 className="hm-done-title">Commande envoyée</h3>
            <p className="hm-lead">
              Nous vous recontactons au {status.phone}.
              {status.ref ? ` Référence : ${status.ref}.` : ''}
            </p>
            <button type="button" className="hm-btn hm-btn-ghost" onClick={() => setStatus({ kind: 'idle' })}>
              Passer une autre commande
            </button>
          </div>
        ) : (
          <form ref={formRef} className="hm-form" onSubmit={submit} noValidate>
            <div className="hm-form-row">
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-name">Nom</label>
                <input className="hm-input" autoComplete="name" {...fieldProps('name')} />
                {err('name')}
              </div>
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-company">Société ou commerce</label>
                <input className="hm-input" autoComplete="organization" {...fieldProps('company')} />
                {err('company')}
              </div>
            </div>
            <div className="hm-form-row">
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-phone">Téléphone ou WhatsApp</label>
                <input className="hm-input" type="tel" inputMode="tel" autoComplete="tel" {...fieldProps('phone')} />
                {errors.phone ? err('phone') : <p className="hm-hint">Exemple : 77 123 45 67</p>}
              </div>
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-email">E-mail <span>(facultatif)</span></label>
                <input className="hm-input" type="email" inputMode="email" autoComplete="email" {...fieldProps('email')} />
                {err('email')}
              </div>
            </div>
            <div className="hm-form-row">
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-profile">Votre activité</label>
                <select className="hm-select hm-form-select" {...fieldProps('profile')}>
                  <option value="" disabled>Choisir</option>
                  {PROFILES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                {err('profile')}
              </div>
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-need">Votre besoin</label>
                <select className="hm-select hm-form-select" {...fieldProps('need')}>
                  <option value="" disabled>Choisir</option>
                  {NEEDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                {err('need')}
              </div>
            </div>


            <div className="hm-field">
              <label className="hm-label" htmlFor="hm-f-message">Message <span>(facultatif)</span></label>
              <textarea className="hm-textarea" rows={3} {...fieldProps('message')} />
              {err('message')}
            </div>

            <div className="hm-hp" aria-hidden="true">
              <label htmlFor="hm-f-website">Site web</label>
              <input id="hm-f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            {status.kind === 'error' && (
              <div className="hm-banner hm-banner-error" role="alert">
                {status.message}
                {status.contact && (
                  <> <Link href="/pages/contact" className="hm-link" style={{ color: 'inherit' }}>Page Contact</Link></>
                )}
              </div>
            )}

            <div className="hm-form-submit">
              <button type="submit" className="hm-btn hm-btn-primary" disabled={sending}>
                {sending ? (<><span className="hm-spinner" aria-hidden="true" />Envoi en cours</>) : 'Envoyer ma commande'}
              </button>
              <p className="hm-hint">Nous répondons par téléphone ou par e-mail.</p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
