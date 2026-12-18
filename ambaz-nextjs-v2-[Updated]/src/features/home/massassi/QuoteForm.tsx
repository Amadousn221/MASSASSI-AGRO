'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { validateQuote, PROFILES, NEEDS, type FieldErrors, type QuoteFields } from '@/lib/massassi/quote';
import { useQuoteStore, quoteTotal, MAX_QTY } from '@/store/quoteStore';
import { useQuoteLines } from './useHydrated';
import { formatFcfa } from '@/lib/massassi/format';
import { siteContact } from '@/data/siteContact';

const EMPTY: QuoteFields = { name: '', company: '', phone: '', email: '', profile: '', need: '', other: '', message: '' };
const ORDER: (keyof FieldErrors)[] = ['name', 'company', 'phone', 'email', 'profile', 'need', 'other', 'message'];

/* Profil choisi dans la section « Pour qui » → valeur du champ Activité */
const FROM_OFFER: Record<string, string> = { grossiste: 'grossiste', restaurant: 'restaurant', hotel: 'hotel' };

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'done'; ref: string | null; phone: string }
  | { kind: 'error'; message: string; contact?: boolean; emailFallback?: boolean };

export function QuoteForm() {
  const lines = useQuoteLines();
  const clear = useQuoteStore((s) => s.clear);
  const setQty = useQuoteStore((s) => s.setQty);
  const remove = useQuoteStore((s) => s.remove);
  const orderNote = useQuoteStore((s) => s.orderNote);
  const transportNote = useQuoteStore((s) => s.transportNote);
  const couponCode = useQuoteStore((s) => s.couponCode);
  const [f, setF] = useState<QuoteFields>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => { if (status.kind === 'done') doneRef.current?.focus(); }, [status.kind]);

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
        body: JSON.stringify({ ...f, lines: lines.map(({ variantId, qty }) => ({ variantId, qty })), orderNote, transportNote, couponCode, website, elapsed: Date.now() - startedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        clear();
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
        setStatus({ kind: 'error', message: 'L’envoi direct est indisponible. Votre saisie est conservée : vous pouvez transmettre votre commande par e-mail.', emailFallback: true });
        return;
      }
      setStatus({ kind: 'error', message: 'La commande n’est pas partie. Votre saisie est conservée : réessayez dans un instant.', contact: true });
    } catch {
      setStatus({ kind: 'error', message: 'Pas de connexion au serveur. Vérifiez votre connexion internet, votre saisie est conservée.' });
    }
  };

  const sending = status.kind === 'sending';
  const emailBody = [
    `Nom : ${f.name}`,
    `Société : ${f.company}`,
    `Téléphone : ${f.phone}`,
    `E-mail : ${f.email || 'non renseigné'}`,
    `Activité : ${f.profile}`,
    `Besoin : ${f.need}`,
    '',
    'Produits :',
    ...lines.map((line) => `- ${line.name}, ${line.pack} : ${line.qty} × ${formatFcfa(line.price)}`),
    '',
    `Message : ${f.message || '—'}`,
    `Note de commande : ${orderNote || '—'}`,
    `Indication de transport : ${transportNote || '—'}`,
    `Code promo à vérifier : ${couponCode || '—'}`,
  ].join('\n');
  const emailHref = `mailto:${siteContact.email}?subject=${encodeURIComponent('Commande MASSASSI-AGRO')}&body=${encodeURIComponent(emailBody)}`;
  const err = (k: keyof FieldErrors) => errors[k] && <p id={`hm-f-${k}-err`} className="hm-error">{errors[k]}</p>;

  return (
    <section id="commande" className="m-section m-white" aria-labelledby="hm-quote-title" style={{ scrollMarginTop: 72 }}>
      <div className="container-main hm-quote">
        <div className="hm-quote-head">
          <p className="m-eyebrow" style={{ margin: 0 }}>Commande</p>
          <h2 id="hm-quote-title" className="m-h2">Passez votre commande</h2>
          <p className="m-lead">
            Choisissez vos produits aux prix affichés et passez commande. Nous la
            recevons, vérifions les disponibilités et la validons.
          </p>
          <p className="hm-small">Vente en gros uniquement, avec un minimum de commande par produit. Enlèvement par vos soins ou livraison organisée par MASSASSI-AGRO ; frais de transport à la charge de l&apos;acheteur.</p>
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
            <div className="hm-lines">
              <div className="hm-lines-head"><h3>Votre sélection</h3><Link href="/shop">Ajouter des produits</Link></div>
              {lines.length ? (
                <>
                  <ul>
                    {lines.map((line) => (
                      <li key={line.variantId} className="hm-line">
                        <span className="hm-line-name">{line.name}<span className="hm-line-pack">{line.pack}</span></span>
                        <div className="hm-line-ctl">
                          <label htmlFor={`hm-qty-${line.variantId}`}>Quantité</label>
                          <input id={`hm-qty-${line.variantId}`} type="number" min={1} max={MAX_QTY} value={line.qty} onChange={(e) => setQty(line.variantId, Number(e.target.value))} className="hm-input" style={{ width: 76, height: 38 }} />
                          <button type="button" className="hm-line-remove" onClick={() => remove(line.variantId)}>Retirer</button>
                        </div>
                        <strong className="hm-line-sum">{formatFcfa(line.price * line.qty)}</strong>
                      </li>
                    ))}
                  </ul>
                  <div className="hm-lines-total"><span>Total aux prix affichés</span><strong>{formatFcfa(quoteTotal(lines))}</strong></div>
                </>
              ) : <p className="hm-lines-empty">Aucun produit sélectionné. Vous pouvez aussi décrire votre besoin dans le message.</p>}
            </div>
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
                {status.emailFallback && (
                  <> <a href={emailHref} className="hm-link" style={{ color: 'inherit' }}>Ouvrir mon e-mail prérempli</a></>
                )}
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
