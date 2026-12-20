'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useQuoteStore, quoteTotal, type QuoteLine } from '@/store/quoteStore';
import { useQuoteLines } from '@/features/home/massassi/useHydrated';
import { useCartCheck } from '@/features/cart/useCartCheck';
import { formatFcfa, packCount, packNoun } from '@/lib/massassi/format';
import { FULFILMENTS, PROFILES, labelOf, validateCheckout, type CheckoutErrors, type CheckoutFields } from '@/lib/massassi/checkout';
import { evaluateRules, hasDefinedMinimums, type RuleIssue } from '@/lib/massassi/order-rules';
import { siteContact } from '@/data/siteContact';

const ACCENT = '#245b35';
const INK = '#1f1a14';
const DARK = ACCENT;

const EMPTY: Omit<CheckoutFields, 'fulfilment' | 'deliveryPlace' | 'notes'> = { firstName: '', lastName: '', company: '', phone: '', email: '', profile: '', acceptTerms: false };
/* Une clé par tentative d'envoi : un double clic ou un nouvel essai réseau ne crée qu'une seule commande. */
const newKey = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2, 12)}-k`);

const ORDER: (keyof CheckoutErrors)[] = ['firstName', 'lastName', 'company', 'profile', 'phone', 'email', 'notes', 'fulfilment', 'deliveryPlace', 'acceptTerms'];

type Done = { ref: string; lines: QuoteLine[]; total: number; phone: string; fulfilment: string; place: string };
type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'error'; message: string; contact?: boolean; email?: boolean };

function IcoCheck() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function CheckoutPageContent() {
  const lines = useQuoteLines();
  const { clear, setOrderNote, setTransportNote, setCouponCode, setFulfilment, setQty, remove, syncPrices } = useQuoteStore();
  const notes = useQuoteStore((s) => s.orderNote);
  const place = useQuoteStore((s) => s.transportNote);
  const couponCode = useQuoteStore((s) => s.couponCode);
  const fulfilment = useQuoteStore((s) => s.fulfilment);
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [done, setDone] = useState<Done | null>(null);
  const [priceNotice, setPriceNotice] = useState(false);
  const startedAt = useRef(0);
  const keyRef = useRef('');
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const check = useCartCheck(lines, !done);

  useEffect(() => { startedAt.current = Date.now(); keyRef.current = newKey(); }, []);
  useEffect(() => { if (done) { doneRef.current?.focus(); window.scrollTo({ top: 0 }); } }, [done]);

  const fields: CheckoutFields = { ...f, fulfilment, deliveryPlace: place, notes };
  const subtotal = quoteTotal(lines);

  const ruleIssues: RuleIssue[] = check.cart
    ? check.cart.issues
    : evaluateRules(lines.map((l) => ({ variantId: l.variantId, sku: '', name: l.name, pack: l.pack, price: l.price, qty: l.qty })));
  const unavailable = check.cart?.unavailable ?? [];
  const cartProblems = [...ruleIssues.map((i) => i.message), ...unavailable.map((u) => `${lines.find((l) => l.variantId === u.variantId)?.name ?? 'Un produit'} : ${u.message}`)];

  /* Après une première tentative, les erreurs se mettent à jour pendant la saisie. */
  useEffect(() => {
    if (tried) setErrors(validateCheckout(fields, lines.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, fulfilment, place, notes, lines.length, tried]);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const fp = (k: keyof CheckoutFields) => ({
    id: `co-f-${k}`,
    name: k,
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `co-f-${k}-err` : undefined,
  });
  const err = (k: keyof CheckoutErrors) => errors[k] && <p id={`co-f-${k}-err`} className="co-error">{errors[k]}</p>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status.kind === 'sending') return;
    setTried(true);
    const errs = validateCheckout(fields, lines.length);
    setErrors(errs);
    const first = ORDER.find((k) => errs[k]);
    if (first) { (document.getElementById(`co-f-${first}`) ?? document.getElementById(`co-f-${first}-0`))?.focus(); return; }
    if (cartProblems.length) { document.getElementById('co-cart-alert')?.focus(); return; }

    setStatus({ kind: 'sending' });
    setPriceNotice(false);
    const website = (formRef.current?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
    try {
      const res = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, couponCode, lines: lines.map(({ variantId, qty }) => ({ variantId, qty })), expectedTotal: subtotal, idempotencyKey: keyRef.current, website, elapsed: Date.now() - startedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ref) {
        keyRef.current = newKey();
        setDone({ ref: data.ref, lines, total: data.subtotal ?? subtotal, phone: f.phone.trim(), fulfilment, place: place.trim() });
        clear();
        setStatus({ kind: 'idle' });
        return;
      }
      if (res.status === 201) {
        setStatus({ kind: 'error', message: 'Votre commande n’a pas pu être enregistrée. Votre saisie est conservée : réessayez dans un instant.', contact: true });
        return;
      }
      if (res.status === 409 && Array.isArray(data.lines)) {
        syncPrices(Object.fromEntries((data.lines as { variantId: string; price: number }[]).map((l) => [l.variantId, l.price])));
        setPriceNotice(true);
        setStatus({ kind: 'idle' });
        return;
      }
      if (res.status === 422) {
        if (data.errors) setErrors(data.errors);
        setStatus({ kind: 'error', message: data.unavailable?.length || data.issues?.length ? 'Votre panier ne respecte pas les conditions de commande. Vérifiez les messages ci-dessus.' : 'Certaines informations sont à corriger.' });
        return;
      }
      if (res.status === 429) {
        setStatus({ kind: 'error', message: 'Plusieurs commandes viennent d’être envoyées depuis cette connexion. Réessayez dans 10 minutes.' });
        return;
      }
      if (res.status === 503) {
        setStatus({ kind: 'error', message: 'L’envoi direct est indisponible. Votre saisie est conservée : vous pouvez nous transmettre votre commande par e-mail.', email: true });
        return;
      }
      setStatus({ kind: 'error', message: 'La commande n’est pas partie. Votre saisie est conservée : réessayez dans un instant.', contact: true });
    } catch {
      setStatus({ kind: 'error', message: 'Pas de connexion au serveur. Vérifiez votre connexion internet : votre saisie est conservée.' });
    }
  };

  const sending = status.kind === 'sending';
  const emailHref = `mailto:${siteContact.email}?subject=${encodeURIComponent('Commande MASSASSI-AGRO')}&body=${encodeURIComponent([
    `Nom : ${f.firstName} ${f.lastName}`, `Société : ${f.company}`, `Téléphone : ${f.phone}`, `Transport : ${labelOf(FULFILMENTS, fulfilment) || '—'} ${place}`, '', 'Produits :',
    ...lines.map((l) => `- ${l.name}, ${l.pack} : ${l.qty} × ${formatFcfa(l.price)}`), '', `Précisions : ${notes || '—'}`,
  ].join('\n'))}`;

  /* ── Confirmation ── */
  if (done) {
    return (
      <>
        <div className="co-hero"><h1 className="co-hero-title" ref={doneRef} tabIndex={-1}>Commande reçue</h1></div>
        <div className="container-main" style={{ paddingTop: '5rem', paddingBottom: '8rem' }}>
          <div className="co-done" role="status">
            <p className="co-done-ref">Référence <strong>{done.ref}</strong></p>
            <p className="co-done-lead">Merci. Votre commande est enregistrée <strong>à confirmer</strong> : aucun paiement n’a été demandé.</p>
            <ol className="co-done-steps">
              <li><strong>Vérification.</strong> Nous contrôlons les disponibilités de vos produits.</li>
              <li><strong>Confirmation.</strong> Nous vous appelons au {done.phone} pour confirmer les disponibilités, les minimums et les conditions{done.fulfilment === 'transport' ? ', ainsi que les frais de transport, à votre charge' : ''}.</li>
              <li><strong>Règlement.</strong> Il n’intervient qu’après cette confirmation.</li>
            </ol>
            <div className="co-order-card" style={{ marginTop: '3rem' }}>
              <div className="co-order-head"><span>Produit</span><span>Sous-total</span></div>
              {done.lines.map((l) => (
                <div key={l.variantId} className="co-order-row">
                  <span className="co-order-name">{l.name}, {l.pack} <span className="co-order-qty">× {packCount(l.pack, l.qty)}</span></span>
                  <span className="co-order-price">{formatFcfa(l.price * l.qty)}</span>
                </div>
              ))}
              <div className="co-order-subtotal"><span>Total produits</span><span>{formatFcfa(done.total)}</span></div>
            </div>
            <p className="co-privacy" style={{ marginTop: '1.4rem' }}>
              {labelOf(FULFILMENTS, done.fulfilment)}{done.place ? ` : ${done.place}` : ''}. Les prix de votre commande confirmée sont figés ; le transport n’est pas compris.
            </p>
            <Link href="/shop" className="co-place-order" style={{ textDecoration: 'none', marginTop: '2.4rem' }}>Retour au catalogue</Link>
          </div>
        </div>
        <style>{coStyles}</style>
      </>
    );
  }

  /* ── Panier vide ── */
  if (lines.length === 0) {
    return (
      <>
        <div className="co-hero"><h1 className="co-hero-title">Validation de la commande</h1></div>
        <div className="container-main" style={{ paddingTop: '6rem', paddingBottom: '8rem' }}>
          <div className="co-empty-state" style={{ textAlign: 'center' }}>
            <p className="co-empty-text">Votre panier est vide.</p>
            <Link href="/shop" className="co-explore-btn">Voir les produits</Link>
          </div>
        </div>
        <style>{coStyles}</style>
      </>
    );
  }

  /* ── Formulaire ── */
  return (
    <>
      <div className="co-hero"><h1 className="co-hero-title">Validation de la commande</h1></div>

      <div className="container-main" style={{ paddingTop: '6rem', paddingBottom: '8rem' }}>
        <form ref={formRef} className="co-layout" onSubmit={submit} noValidate>
          {/* ── GAUCHE : coordonnées ── */}
          <section>
            <h2 className="co-section-title">Vos coordonnées</h2>
            <div className="co-fields">
              <div className="co-row-2">
                <div className="co-field">
                  <label className="co-label" htmlFor="co-f-firstName">Prénom<span className="co-req" aria-hidden="true">*</span></label>
                  <input type="text" autoComplete="given-name" className="co-input" value={f.firstName} onChange={set('firstName')} {...fp('firstName')} />
                  {err('firstName')}
                </div>
                <div className="co-field">
                  <label className="co-label" htmlFor="co-f-lastName">Nom<span className="co-req" aria-hidden="true">*</span></label>
                  <input type="text" autoComplete="family-name" className="co-input" value={f.lastName} onChange={set('lastName')} {...fp('lastName')} />
                  {err('lastName')}
                </div>
              </div>

              <div className="co-field">
                <label className="co-label" htmlFor="co-f-company">Société ou commerce<span className="co-req" aria-hidden="true">*</span></label>
                <input type="text" autoComplete="organization" className="co-input" value={f.company} onChange={set('company')} {...fp('company')} />
                {err('company')}
              </div>

              <div className="co-field">
                <label className="co-label" htmlFor="co-f-profile">Votre activité<span className="co-req" aria-hidden="true">*</span></label>
                <select className="co-select" value={f.profile} onChange={set('profile')} {...fp('profile')}>
                  <option value="" disabled>Choisir</option>
                  {PROFILES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
                {err('profile')}
              </div>

              <div className="co-field">
                <label className="co-label" htmlFor="co-f-phone">Téléphone ou WhatsApp<span className="co-req" aria-hidden="true">*</span></label>
                <input type="tel" inputMode="tel" autoComplete="tel" className="co-input" value={f.phone} onChange={set('phone')} {...fp('phone')} />
                {errors.phone ? err('phone') : <p className="co-hint">Nous vous appelons sur ce numéro pour confirmer. Exemple : 77 123 45 67</p>}
              </div>

              <div className="co-field">
                <label className="co-label" htmlFor="co-f-email">E-mail <span className="co-opt">(facultatif)</span></label>
                <input type="email" inputMode="email" autoComplete="email" className="co-input" value={f.email} onChange={set('email')} {...fp('email')} />
                {err('email')}
              </div>

              <div className="co-field">
                <label className="co-label" htmlFor="co-f-notes">Précisions sur la commande <span className="co-opt">(facultatif)</span></label>
                <textarea className="co-textarea" rows={5} value={notes} maxLength={1000} onChange={(e) => setOrderNote(e.target.value)} {...fp('notes')} />
                {err('notes')}
              </div>

              <div className="co-hp" aria-hidden="true">
                <label htmlFor="co-f-website">Site web</label>
                <input id="co-f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
            </div>
          </section>

          {/* ── DROITE : votre commande ── */}
          <aside className="co-order-aside">
            <h2 className="co-section-title">Votre commande</h2>

            <div className="co-order-card">
              <div className="co-order-head"><span>Produit</span><span>Sous-total</span></div>
              {lines.map((l) => (
                <div key={l.variantId} className="co-order-row">
                  <span className="co-order-name">
                    {l.name}, {l.pack} <span className="co-order-qty">× {packCount(l.pack, l.qty)}</span>
                    <span className="co-order-unit">{formatFcfa(l.price)} par {packNoun(l.pack)}</span>
                    <span className="co-order-edit">
                      <button type="button" onClick={() => setQty(l.variantId, Math.max(1, l.qty - 1))} aria-label={`Diminuer la quantité de ${l.name}, ${l.pack}`} disabled={l.qty <= 1}>−</button>
                      <button type="button" onClick={() => setQty(l.variantId, l.qty + 1)} aria-label={`Augmenter la quantité de ${l.name}, ${l.pack}`}>+</button>
                      <button type="button" className="co-order-remove" onClick={() => remove(l.variantId)}>Retirer</button>
                    </span>
                  </span>
                  <span className="co-order-price">{formatFcfa(l.price * l.qty)}</span>
                </div>
              ))}
              <div className="co-order-subtotal"><span>Sous-total</span><span>{formatFcfa(subtotal)}</span></div>
            </div>

            {(cartProblems.length > 0 || check.status === 'error' || priceNotice) && (
              <div id="co-cart-alert" tabIndex={-1} className="co-banner co-banner-error" role="alert" style={{ marginTop: '1.4rem' }}>
                {priceNotice && <p>Les prix ont été mis à jour depuis votre dernier passage. Vérifiez le nouveau total, puis envoyez à nouveau.</p>}
                {cartProblems.map((m) => <p key={m}>{m}</p>)}
                {cartProblems.length > 0 && <p><Link href="/cart" className="co-link">Modifier mon panier</Link></p>}
                {check.status === 'error' && cartProblems.length === 0 && !priceNotice && <p>Vérification du panier impossible pour le moment : elle sera refaite à l’envoi.</p>}
              </div>
            )}

            <div className="co-discount-row">
              <label className="co-sr" htmlFor="co-coupon">Code promotionnel (facultatif)</label>
              <input id="co-coupon" type="text" placeholder="Code promotionnel (facultatif)" value={couponCode} maxLength={80} autoCapitalize="characters" onChange={(e) => setCouponCode(e.target.value)} className="co-discount-input" />
            </div>
            <p className="co-hint" style={{ marginTop: '0.8rem' }}>Le code est vérifié à la confirmation ; le total affiché reste inchangé.</p>

            <div className="co-total-bar">
              <span className="co-total-label">Total produits</span>
              <span className="co-total-amount">{formatFcfa(subtotal)}</span>
            </div>
            <p className="co-hint">Transport non compris : ses frais, à votre charge, vous sont précisés avant l’expédition.</p>

            {/* Retrait ou transport (à la place des modes de paiement du template : aucun paiement en ligne) */}
            <fieldset className="co-payment-wrap" aria-describedby={errors.fulfilment ? 'co-f-fulfilment-err' : undefined}>
              <legend className="co-legend">Retrait ou transport<span className="co-req" aria-hidden="true">*</span></legend>
              {FULFILMENTS.map(([value, label, help], i) => (
                <label key={value} className="co-payment-opt">
                  <input className="co-sr" type="radio" name="fulfilment" id={`co-f-fulfilment-${i}`} value={value} checked={fulfilment === value} onChange={() => setFulfilment(value)} />
                  <span className={`co-radio-dot${fulfilment === value ? ' co-radio-on' : ''}`} aria-hidden="true">{fulfilment === value && <IcoCheck />}</span>
                  <span className="co-payment-text"><strong>{label}</strong><small>{help}</small></span>
                </label>
              ))}
              {err('fulfilment')}
              {fulfilment === 'transport' && (
                <div className="co-field" style={{ marginTop: '1.2rem' }}>
                  <label className="co-label" htmlFor="co-f-deliveryPlace">Lieu de livraison<span className="co-req" aria-hidden="true">*</span></label>
                  <input type="text" className="co-input" value={place} maxLength={300} placeholder="Ville, quartier ou adresse" onChange={(e) => setTransportNote(e.target.value)} {...fp('deliveryPlace')} />
                  {err('deliveryPlace')}
                </div>
              )}
            </fieldset>

            <div className="co-paynote">
              <strong>Paiement à la livraison ou par Wave.</strong> Nous vérifions les disponibilités et vous confirmons les conditions{hasDefinedMinimums() ? '' : ', dont le minimum propre à chaque produit,'} avant tout règlement.
            </div>

            <p className="co-privacy">
              Vos données servent uniquement à traiter votre commande, selon notre{' '}
              <Link href="/pages/privacy-policy" className="co-link">politique de confidentialité</Link>.
            </p>

            <label className="co-terms">
              <input type="checkbox" checked={f.acceptTerms} onChange={(e) => setF((p) => ({ ...p, acceptTerms: e.target.checked }))} className="co-terms-check" {...fp('acceptTerms')} />
              <span>J’ai lu et j’accepte les <Link href="/pages/terms-of-service" className="co-link">conditions de vente</Link>.</span>
            </label>
            {err('acceptTerms')}

            {status.kind === 'error' && (
              <div className="co-banner co-banner-error" role="alert">
                {status.message}
                {status.email && <> <a href={emailHref} className="co-link">Ouvrir mon e-mail prérempli</a></>}
                {status.contact && <> <Link href="/pages/contact" className="co-link">Page Contact</Link></>}
              </div>
            )}

            <button type="submit" className="co-place-order" disabled={sending} aria-busy={sending}>
              {sending ? (<><span className="co-spinner" aria-hidden="true" />Envoi en cours</>) : 'Envoyer ma commande'}
            </button>
            <p className="co-hint" style={{ textAlign: 'center' }}>Envoyer la commande ne vous engage à aucun paiement.</p>
          </aside>
        </form>
      </div>

      <style>{coStyles}</style>
    </>
  );
}

/* ── Styles ──────────────────────────────────────────────────── */

const coStyles = `
  /* ── Hero ── */
  .co-hero {
    background: linear-gradient(135deg, #ffffff 0%, #f4f7f3 50%, #e9f0e8 100%);
    padding: 5.5rem 0;
    text-align: center;
  }
  .co-hero-title {
    font-size: 4rem;
    font-weight: 400;
    color: var(--color-heading);
    letter-spacing: 0.01em;
  }

  /* ── Two-column layout ── */
  .co-layout {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: 5rem;
    align-items: start;
  }

  /* ── Section titles ── */
  .co-section-title {
    font-size: 2.2rem;
    font-weight: 700;
    color: var(--color-heading);
    margin-bottom: 3rem;
  }

  /* ── Billing form ── */
  .co-fields { display: flex; flex-direction: column; gap: 2rem; }
  .co-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.8rem; }
  .co-field { display: flex; flex-direction: column; gap: 0.7rem; }
  .co-label {
    font-size: 1.6rem;
    font-weight: 500;
    color: var(--color-heading);
  }
  .co-req { color: #b42318; margin-left: 0.15rem; }
  .co-input {
    width: 100%;
    height: 4.8rem;
    border: 1px solid #ddd;
    border-radius: 0.4rem;
    padding: 0 1.4rem;
    font-size: 1.4rem;
    color: var(--color-heading);
    background: #fff;
    outline: none;
    font-family: inherit;
    transition: border-color 0.2s;
  }
  .co-input::placeholder { color: #bbb; }
  .co-input:focus { border-color: #999; }
  .co-select {
    width: 100%;
    height: 4.8rem;
    border: 1px solid #ddd;
    border-radius: 0.4rem;
    padding: 0 1.4rem;
    font-size: 1.4rem;
    color: #555;
    background: #fff;
    outline: none;
    cursor: pointer;
    font-family: inherit;
    transition: border-color 0.2s;
  }
  .co-select:focus { border-color: #999; }
  .co-textarea {
    width: 100%;
    border: 1px solid #ddd;
    border-radius: 0.4rem;
    padding: 1.2rem 1.4rem;
    font-size: 1.4rem;
    color: var(--color-heading);
    background: #fff;
    outline: none;
    resize: vertical;
    font-family: inherit;
    line-height: 1.5;
    min-height: 13rem;
    transition: border-color 0.2s;
  }
  .co-textarea:focus { border-color: #999; }

  /* ── Sticky aside ── */
  .co-order-aside {
    position: sticky;
    top: 2rem;
    max-height: calc(100vh - 4rem);
    overflow-y: auto;
    scrollbar-width: none;
  }
  .co-order-aside::-webkit-scrollbar { display: none; }

  /* ── Order card (cart items) ── */
  .co-order-card {
    background: #f7f7f7;
    border: 1px solid #e5e5e5;
    border-radius: 0.6rem;
    overflow: hidden;
    margin-bottom: 1.6rem;
  }
  .co-empty-state {
    padding: 4rem 2.4rem;
    text-align: center;
  }
  .co-empty-text {
    font-size: 1.5rem;
    color: #666;
    margin-bottom: 2rem;
  }
  .co-explore-btn {
    display: block;
    background: ${DARK};
    color: #fff;
    font-size: 1.5rem;
    font-weight: 600;
    padding: 1.4rem 0;
    border-radius: 0.4rem;
    text-decoration: none;
    text-align: center;
    transition: background 0.2s;
  }
  .co-explore-btn:hover { background: #1b4528; }
  .co-order-head {
    display: flex;
    justify-content: space-between;
    padding: 1.2rem 2rem;
    background: #fafafa;
    border-bottom: 1px solid #e0e0e0;
    font-size: 1.3rem;
    font-weight: 600;
    color: #666;
  }
  .co-order-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 1.2rem 2rem;
    border-bottom: 1px solid #f0f0f0;
    gap: 1rem;
  }
  .co-order-name {
    font-size: 1.35rem;
    color: var(--color-heading);
    flex: 1;
    line-height: 1.4;
  }
  .co-order-qty { color: #5a564f; }
  .co-order-price {
    font-size: 1.35rem;
    font-weight: 500;
    color: var(--color-heading);
    white-space: nowrap;
  }
  .co-order-subtotal {
    display: flex;
    justify-content: space-between;
    padding: 1.2rem 2rem;
    background: #fafafa;
    border-top: 1px solid #e0e0e0;
    font-size: 1.4rem;
    font-weight: 600;
    color: var(--color-heading);
  }

  /* ── Discount code ── */
  .co-discount-row {
    display: flex;
    border: 1px solid #e0e0e0;
    border-radius: 0.4rem;
    overflow: hidden;
    margin-bottom: 2rem;
  }
  .co-discount-input {
    flex: 1;
    height: 4.8rem;
    border: none;
    border-right: 1px solid #e0e0e0;
    padding: 0 1.6rem;
    font-size: 1.4rem;
    color: var(--color-heading);
    outline: none;
    font-family: inherit;
    background: #fff;
    min-width: 0;
  }
  .co-discount-input::placeholder { color: #5a564f; }
  .co-discount-apply {
    background: ${DARK};
    color: #fff;
    font-size: 1.45rem;
    font-weight: 600;
    padding: 0 2.4rem;
    height: 4.8rem;
    border: none;
    cursor: pointer;
    white-space: nowrap;
    font-family: inherit;
    flex-shrink: 0;
    transition: background 0.2s;
  }
  .co-discount-apply:hover { background: #333; }

  /* ── Total bar ── */
  .co-total-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.6rem 0 2rem;
    border-top: 1px solid #e0e0e0;
    border-bottom: 1px solid #e0e0e0;
    margin-bottom: 2.4rem;
  }
  .co-total-label {
    font-size: 2rem;
    font-weight: 700;
    color: var(--color-heading);
  }
  .co-total-amount {
    font-size: 2rem;
    font-weight: 700;
    color: var(--color-heading);
  }

  /* ── Payment methods ── */
  .co-payment-wrap {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
    margin-bottom: 2.2rem;
    padding-bottom: 2.2rem;
    border-bottom: 1px solid #e0e0e0;
  }
  .co-payment-opt {
    display: flex;
    align-items: center;
    gap: 1rem;
    cursor: pointer;
    user-select: none;
  }
  .co-radio-dot {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    border: 2px solid #ccc;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #fff;
    transition: border-color 0.18s, background 0.18s;
  }
  .co-radio-on {
    background: ${ACCENT};
    border-color: ${ACCENT};
  }
  .co-payment-text {
    font-size: 1.4rem;
    font-weight: 500;
    color: var(--color-heading);
  }

  /* ── Privacy & terms ── */
  .co-privacy {
    font-size: 1.3rem;
    color: #666;
    line-height: 1.65;
    margin-bottom: 1.8rem;
  }
  .co-link {
    color: ${INK};
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .co-terms {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    font-size: 1.35rem;
    color: var(--color-body);
    cursor: pointer;
    margin-bottom: 2.6rem;
    line-height: 1.5;
  }
  .co-terms-check {
    width: 1.6rem;
    height: 1.6rem;
    flex-shrink: 0;
    margin-top: 0.1rem;
    cursor: pointer;
    accent-color: ${ACCENT};
  }

  /* ── Place order button ── */
  .co-place-order {
    width: 100%;
    background: ${DARK};
    color: #fff;
    font-size: 1.55rem;
    font-weight: 600;
    height: 5.6rem;
    border: none;
    border-radius: 0.4rem;
    cursor: pointer;
    font-family: inherit;
    letter-spacing: 0.01em;
    transition: background 0.2s;
  }
  .co-place-order:hover:not(:disabled) { background: #1b4528; }
  .co-place-order:disabled { opacity: 0.45; cursor: not-allowed; }

  /* ── Responsive ── */
  @media (max-width: 749px) {
    .co-layout { grid-template-columns: 1fr; gap: 4rem; }
    .co-row-2 { grid-template-columns: 1fr; }
    .co-hero-title { font-size: 3rem; }
  }
  @media (min-width: 750px) and (max-width: 1023px) {
    .co-layout { grid-template-columns: 1fr 1fr; gap: 3rem; }
  }
  /* ── ajouts MASSASSI-AGRO ── */
  .co-hero-title { font-weight: 600; }
  .co-opt { font-weight: 400; color: #4a463f; }
  .co-hint { font-size: 1.3rem; line-height: 1.5; color: #4a463f; margin: 0.6rem 0 0; }
  .co-error { font-size: 1.3rem; line-height: 1.45; color: #b42318; margin: 0.2rem 0 0; }
  .co-input[aria-invalid='true'], .co-select[aria-invalid='true'], .co-textarea[aria-invalid='true'] { border-color: #b42318; }
  .co-input:focus-visible, .co-select:focus-visible, .co-textarea:focus-visible, .co-discount-input:focus-visible { outline: 2px solid ${INK}; outline-offset: 1px; }
  .co-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .co-hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
  .co-order-aside { position: static; max-height: none; overflow: visible; }
  .co-order-unit { display: block; font-size: 1.25rem; color: #4a463f; }
  .co-order-edit { display: flex; align-items: center; gap: 0.6rem; margin-top: 0.6rem; }
  .co-order-edit button { min-width: 3.2rem; height: 3.2rem; padding: 0 0.8rem; border: 1px solid #d6d6d0; border-radius: 0.4rem; background: #fff; color: ${INK}; font-size: 1.4rem; cursor: pointer; font-family: inherit; }
  .co-order-edit button:hover:not(:disabled) { background: #f4f4f1; }
  .co-order-edit button:disabled { opacity: .35; cursor: not-allowed; }
  .co-order-edit .co-order-remove { border: 0; background: none; text-decoration: underline; text-underline-offset: 2px; font-size: 1.25rem; }
  .co-discount-input { width: 100%; }
  .co-legend { font-size: 1.6rem; font-weight: 600; color: ${INK}; padding: 0; margin-bottom: 1.2rem; }
  fieldset.co-payment-wrap { border: 0; margin-inline: 0; padding-inline: 0; min-width: 0; }
  .co-payment-opt { align-items: flex-start; position: relative; padding: 1.2rem 1.4rem; border: 1px solid #e0e0e0; border-radius: 0.8rem; }
  .co-payment-opt:has(.co-radio-on) { border-color: ${ACCENT}; box-shadow: inset 0 0 0 1px ${ACCENT}; }
  .co-payment-opt:focus-within { outline: 2px solid ${INK}; outline-offset: 2px; }
  .co-payment-opt .co-radio-dot { margin-top: 0.2rem; }
  .co-payment-text strong { display: block; font-weight: 600; }
  .co-payment-text small { display: block; margin-top: 0.3rem; font-size: 1.3rem; line-height: 1.45; font-weight: 400; color: #4a463f; }
  .co-paynote { margin-bottom: 2rem; padding: 1.2rem 1.4rem; background: #f6f5f1; border-left: 3px solid ${INK}; font-size: 1.35rem; line-height: 1.55; color: ${INK}; }
  .co-terms-check[aria-invalid='true'] { outline: 2px solid #b42318; }
  .co-banner { margin: 0 0 1.8rem; padding: 1.2rem 1.4rem; font-size: 1.35rem; line-height: 1.5; }
  .co-banner p { margin: 0 0 0.5rem; }
  .co-banner-error { background: #fdf0ee; border-left: 3px solid #b42318; color: #7a1a10; }
  .co-banner .co-link { color: inherit; }
  .co-place-order { display: flex; align-items: center; justify-content: center; gap: 0.9rem; width: 100%; }
  .co-place-order:disabled { cursor: not-allowed; opacity: .7; }
  .co-place-order:focus-visible, .co-explore-btn:focus-visible { outline: 2px solid ${INK}; outline-offset: 3px; }
  .co-spinner { width: 1.6rem; height: 1.6rem; border: 2px solid rgba(255,255,255,.4); border-top-color: #fff; border-radius: 50%; animation: co-spin .7s linear infinite; }
  @keyframes co-spin { to { transform: rotate(360deg); } }
  .co-done { max-width: 72rem; margin: 0 auto; }
  .co-done-ref { font-size: 1.6rem; color: ${INK}; margin-bottom: 1rem; }
  .co-done-lead { font-size: 1.8rem; line-height: 1.5; color: ${INK}; margin-bottom: 2.4rem; }
  .co-done-steps { list-style: decimal; margin: 0; padding-left: 2.2rem; display: grid; gap: 1.2rem; font-size: 1.5rem; line-height: 1.55; color: ${INK}; }
  @media (prefers-reduced-motion: reduce) { .co-spinner { animation-duration: 2s; } .co-radio-dot, .co-place-order { transition: none; } }

  /* ── mobile ── */
  .co-layout > section, .co-layout > aside { min-width: 0; }
  @media (max-width: 749px) {
    .co-layout { grid-template-columns: minmax(0, 1fr); gap: 4rem; }
    .co-hero { padding: 3.2rem 0; }
    .co-hero-title { font-size: 2.6rem; padding-inline: 1.6rem; }
    .co-row-2 { grid-template-columns: minmax(0, 1fr); }
    .co-section-title { margin-bottom: 2rem; }
    .co-order-row { padding-inline: 1.4rem; }
    .co-order-head, .co-order-subtotal { padding-inline: 1.4rem; }
  }
`;
