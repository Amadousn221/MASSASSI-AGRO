'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { formatFcfa, packCount, type CatalogProduct } from '@/lib/massassi/format';
import { validateQuote, type FieldErrors, type QuoteFields } from '@/lib/massassi/quote';
import { useQuoteStore, quoteTotal } from '@/store/quoteStore';
import { useQuoteLines } from './useHydrated';
import { Stepper } from '../components/FeaturedCollection';

const EMPTY: QuoteFields = { name: '', company: '', phone: '', email: '', other: '', message: '' };
const ORDER: (keyof FieldErrors)[] = ['name', 'company', 'phone', 'email', 'products', 'other', 'message'];

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'done'; ref: string | null; phone: string; count: number }
  | { kind: 'error'; message: string; contact?: boolean };

export function QuoteForm({ products }: { products: CatalogProduct[] }) {
  const lines = useQuoteLines();
  const { setQty, remove, clear } = useQuoteStore();
  const [f, setF] = useState<QuoteFields>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => { if (status.kind === 'done') doneRef.current?.focus(); }, [status.kind]);

  /* Après une première tentative, les erreurs se mettent à jour pendant la saisie. */
  useEffect(() => {
    if (tried) setErrors(validateQuote(f, lines.length));
  }, [f, lines.length, tried]);

  const set = (k: keyof QuoteFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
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
    const errs = validateQuote(f, lines.length);
    setErrors(errs);
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      const target = first === 'products' ? 'hm-f-other' : `hm-f-${first}`;
      document.getElementById(target)?.focus();
      return;
    }

    setStatus({ kind: 'sending' });
    const website = (formRef.current?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
    try {
      const res = await fetch('/api/devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...f,
          lines: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
          website,
          elapsed: Date.now() - startedAt.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({ kind: 'done', ref: data.ref ?? null, phone: f.phone.trim(), count: lines.length });
        clear();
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
        setStatus({ kind: 'error', message: 'Plusieurs demandes viennent d’être envoyées depuis cette connexion. Réessayez dans 10 minutes.' });
        return;
      }
      if (res.status === 503) {
        setStatus({ kind: 'error', message: 'L’envoi en ligne n’est pas encore activé. Votre liste reste enregistrée sur cet appareil : transmettez-la depuis la page Contact.', contact: true });
        return;
      }
      setStatus({ kind: 'error', message: 'La demande n’est pas partie. Votre saisie est conservée : réessayez dans un instant.', contact: true });
    } catch {
      setStatus({ kind: 'error', message: 'Pas de connexion au serveur. Vérifiez votre connexion internet, votre saisie est conservée.' });
    }
  };

  const sending = status.kind === 'sending';
  const productHref = (id: string) => products.find((p) => p.id === id)?.slug;

  return (
    <section id="devis" className="m-section m-white" aria-labelledby="hm-quote-title" style={{ scrollMarginTop: 72 }}>
      <div className="container-main hm-quote">
        <div className="hm-quote-head">
          <p className="m-eyebrow" style={{ margin: 0 }}>Devis</p>
          <h2 id="hm-quote-title" className="m-h2">Envoyez votre liste de produits</h2>
          <p className="m-lead">
            Nous revenons vers vous avec les prix, les conditionnements et les
            quantités confirmés.
          </p>
          <p className="hm-small">Réservé aux professionnels. Enlèvement et transport à la charge de l&apos;acheteur.</p>
        </div>

        {status.kind === 'done' ? (
          <div ref={doneRef} className="hm-done" tabIndex={-1} role="status">
            <h3 className="hm-done-title">Demande envoyée</h3>
            <p className="hm-lead">
              {status.count > 0 ? `${status.count} produit${status.count > 1 ? 's' : ''} transmis. ` : ''}
              Nous vous recontactons au {status.phone} avec le devis.
              {status.ref ? ` Référence : ${status.ref}.` : ''}
            </p>
            <button type="button" className="hm-btn hm-btn-ghost" onClick={() => setStatus({ kind: 'idle' })}>
              Faire une autre demande
            </button>
          </div>
        ) : (
          <form ref={formRef} className="hm-form" onSubmit={submit} noValidate>
            <div className="hm-form-row">
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-name">Nom</label>
                <input className="hm-input" autoComplete="name" {...fieldProps('name')} />
                {errors.name && <p id="hm-f-name-err" className="hm-error">{errors.name}</p>}
              </div>
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-company">Société ou commerce</label>
                <input className="hm-input" autoComplete="organization" {...fieldProps('company')} />
                {errors.company && <p id="hm-f-company-err" className="hm-error">{errors.company}</p>}
              </div>
            </div>
            <div className="hm-form-row">
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-phone">Téléphone ou WhatsApp</label>
                <input className="hm-input" type="tel" inputMode="tel" autoComplete="tel" {...fieldProps('phone')} />
                {errors.phone ? <p id="hm-f-phone-err" className="hm-error">{errors.phone}</p> : <p className="hm-hint">Exemple : 77 123 45 67</p>}
              </div>
              <div className="hm-field">
                <label className="hm-label" htmlFor="hm-f-email">E-mail <span>(facultatif)</span></label>
                <input className="hm-input" type="email" inputMode="email" autoComplete="email" {...fieldProps('email')} />
                {errors.email && <p id="hm-f-email-err" className="hm-error">{errors.email}</p>}
              </div>
            </div>

            <fieldset className="hm-field" style={{ border: 0, margin: 0, padding: 0 }}>
              <legend className="hm-label" style={{ marginBottom: 8 }}>Produits et quantités</legend>
              <div className="hm-lines">
                <div className="hm-lines-head">
                  <span className="hm-small">
                    {lines.length > 0 ? `${lines.length} produit${lines.length > 1 ? 's' : ''} depuis le catalogue` : 'Votre liste'}
                  </span>
                  <a href="#catalogue" className="hm-link">{lines.length > 0 ? 'Ajouter un produit' : 'Ouvrir le catalogue'}</a>
                </div>
                {lines.length > 0 ? (
                  <>
                    <ul>
                      {lines.map((l) => (
                        <li key={l.variantId} className="hm-line">
                          <span className="hm-line-name">
                            {productHref(l.productId) ? (
                              <Link href={`/products/${productHref(l.productId)}`} className="hm-link" style={{ color: 'inherit', fontSize: 15 }}>{l.name}</Link>
                            ) : l.name}
                            <span className="hm-line-pack">{l.pack}, {formatFcfa(l.price)}</span>
                          </span>
                          <span className="hm-line-ctl">
                            <Stepper value={l.qty} onChange={(n) => setQty(l.variantId, n)} label={`Quantité de ${l.name}`} />
                            <button type="button" className="hm-line-remove" onClick={() => remove(l.variantId)} aria-label={`Retirer ${l.name}, ${l.pack}`}>
                              Retirer
                            </button>
                          </span>
                          <span className="hm-line-sum" aria-label={`Sous-total ${l.name}`}>
                            {formatFcfa(l.price * l.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="hm-lines-total">
                      <span>Total aux prix de référence, {lines.reduce((n, l) => n + l.qty, 0)} unités</span>
                      <strong>{formatFcfa(quoteTotal(lines))}</strong>
                    </p>
                  </>
                ) : (
                  <p className="hm-lines-empty">
                    Aucun produit pour l&apos;instant. Ajoutez-les depuis le catalogue, ou décrivez-les
                    dans le champ ci-dessous.
                  </p>
                )}
              </div>
              {errors.products && <p id="hm-f-products-err" className="hm-error" role="alert">{errors.products}</p>}
            </fieldset>

            <div className="hm-field">
              <label className="hm-label" htmlFor="hm-f-other">Autres produits ou précisions <span>(facultatif si votre liste est remplie)</span></label>
              <textarea
                className="hm-textarea"
                rows={3}
                placeholder="Ex. : 40 sacs d’oignons 1er choix chaque semaine"
                {...fieldProps('other')}
                aria-describedby={[errors.other && 'hm-f-other-err', errors.products && 'hm-f-products-err'].filter(Boolean).join(' ') || undefined}
                aria-invalid={errors.other || errors.products ? true : undefined}
              />
              {errors.other && <p id="hm-f-other-err" className="hm-error">{errors.other}</p>}
            </div>

            <div className="hm-field">
              <label className="hm-label" htmlFor="hm-f-message">Message <span>(facultatif)</span></label>
              <textarea className="hm-textarea" rows={3} {...fieldProps('message')} />
              {errors.message && <p id="hm-f-message-err" className="hm-error">{errors.message}</p>}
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
                {sending ? (<><span className="hm-spinner" aria-hidden="true" />Envoi en cours</>) : 'Envoyer la demande de devis'}
              </button>
              <p className="hm-hint">Nous répondons par téléphone ou par e-mail.</p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
