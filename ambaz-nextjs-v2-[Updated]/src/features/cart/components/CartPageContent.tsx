'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Boxes, ClipboardCheck, Banknote } from 'lucide-react';
import { useQuoteStore, quoteTotal } from '@/store/quoteStore';
import { useQuoteLines } from '@/features/home/massassi/useHydrated';
import { useCartCheck } from '@/features/cart/useCartCheck';
import { QtyStepper } from './QtyStepper';
import { FULFILMENTS } from '@/lib/massassi/checkout';
import { evaluateRules, hasDefinedMinimums } from '@/lib/massassi/order-rules';
import { formatFcfa, packNoun } from '@/lib/massassi/format';

const ACCENT = '#245b35';
const INK = '#1f1a14';

/* ── Icônes ──────────────────────────────────────────────────── */

function IcoTruck({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="1" y="3" width="14" height="12" rx="1" />
      <path d="M15 8h4l3 3.5V18h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2" />
      <circle cx="18.5" cy="18.5" r="2" />
    </svg>
  );
}
function IcoPercent() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  );
}
function IcoDoc() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
function IcoClose() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function IcoChevron({ open }: { open: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"
      style={{ transform: open ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s ease', flexShrink: 0 }}>
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

/* ── Éléments du template ────────────────────────────────────── */

/* Réassurance : uniquement des faits validés. */
function TrustBadges() {
  const badges = [
    { Icon: Boxes, title: 'Vente en gros', desc: 'Conditionnements entiers, jamais à l’unité' },
    { Icon: ClipboardCheck, title: 'Disponibilités vérifiées', desc: 'Confirmées avant tout règlement' },
    { Icon: Banknote, title: 'Paiement à la livraison ou par Wave', desc: 'Vous réglez après confirmation' },
  ];
  return (
    <div className="cp-trust">
      {badges.map(({ Icon, title, desc }) => (
        <div key={title} className="cp-trust-card">
          <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
          <p className="cp-trust-title">{title}</p>
          <p className="cp-trust-desc">{desc}</p>
        </div>
      ))}
    </div>
  );
}

function PurchaseTerms() {
  return (
    <div className="cp-gift-box">
      <h3 className="cp-gift-heading">Conditions d’achat</h3>
      <ul className="cp-terms-list">
        <li>Les prix affichés sont par conditionnement. Le transport n’est pas compris.</li>
        <li>{hasDefinedMinimums()
          ? 'Un minimum de commande s’applique : il est vérifié dans votre panier.'
          : 'Chaque produit se commande en conditionnement entier. Un montant minimum d’achat s’applique au panier pour passer commande.'}</li>
        <li>Nous vérifions les disponibilités et vous confirmons les conditions avant tout règlement.</li>
        <li>Transport à la charge de l’acheteur : retrait par vos soins ou transport organisé par MASSASSI-AGRO.</li>
      </ul>
    </div>
  );
}

function AccordionSection({ icon, title, children, defaultOpen = true }: { icon: ReactNode; title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="cp-accord">
      <button type="button" className="cp-accord-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="cp-accord-icon">{icon}</span>
        <span className="cp-accord-title">{title}</span>
        <IcoChevron open={open} />
      </button>
      <div style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: 'grid-template-rows 320ms cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}>
        <div style={{ overflow: 'hidden' }}>
          <div className="cp-accord-body">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────── */

export function CartPageContent() {
  const items = useQuoteLines();
  const { setQty, remove, setOrderNote, setTransportNote, setCouponCode, setFulfilment } = useQuoteStore();
  const orderNote = useQuoteStore((s) => s.orderNote);
  const transportNote = useQuoteStore((s) => s.transportNote);
  const couponCode = useQuoteStore((s) => s.couponCode);
  const fulfilment = useQuoteStore((s) => s.fulfilment);
  const check = useCartCheck(items);

  const total = quoteTotal(items);
  /* Règles : le serveur fait foi ; en attendant sa réponse, les mêmes règles sont évaluées ici. */
  const issues = check.cart ? check.cart.issues : evaluateRules(items.map((l) => ({ variantId: l.variantId, sku: '', name: l.name, pack: l.pack, price: l.price, qty: l.qty })));
  const unavailable = check.cart?.unavailable ?? [];
  const lineProblem = (id: string) => [...issues.filter((i) => i.variantId === id).map((i) => i.message), ...unavailable.filter((u) => u.variantId === id).map((u) => u.message)];
  const generalIssues = issues.filter((i) => i.variantId === null);
  const blocked = issues.length > 0 || unavailable.length > 0 || check.status === 'loading';

  if (items.length === 0) {
    return (
      <>
        <div className="container-main" style={{ paddingTop: '3.6rem', paddingBottom: '8rem' }}>
          <h1 className="cp-page-title">Votre panier</h1>
          <div className="cp-empty-center">
            <p className="cp-empty-text">Votre panier est vide.</p>
            <Link href="/shop" className="cp-return-btn">Voir les produits</Link>
          </div>
          <TrustBadges />
        </div>
        <style>{cpStyles}</style>
      </>
    );
  }

  return (
    <>
      <div className="container-main" style={{ paddingTop: '3.6rem', paddingBottom: '8rem' }}>
        <h1 className="cp-page-title">Votre panier</h1>

        <div className="cp-layout">
          {/* ── Colonne gauche ── */}
          <div className="cp-left">
            <div className="cp-cart-box">
              <div className="cp-cart-head">
                <span className="cp-cart-label">Votre panier</span>
                <span className="cp-cart-count">{items.length} référence{items.length > 1 ? 's' : ''}</span>
              </div>

              {items.map((item) => {
                const problems = lineProblem(item.variantId);
                return (
                  <div key={item.variantId} className="cp-item" style={{ position: 'relative' }}>
                    <Link href={item.slug ? `/products/${item.slug}` : '/shop'} className="cp-item-img">
                      <Image src={item.image ?? '/massassi/products/placeholder.svg'} alt={item.name} fill sizes="100px" style={{ objectFit: 'contain' }} />
                    </Link>
                    <div className="cp-item-body">
                      <Link href={item.slug ? `/products/${item.slug}` : '/shop'} className="cp-item-name">{item.name}</Link>
                      <p className="cp-item-attr">{item.pack}</p>
                      <p className="cp-item-attr">{formatFcfa(item.price)} par {packNoun(item.pack)}</p>
                      <div className="cp-item-foot">
                        <QtyStepper value={item.qty} onChange={(q) => setQty(item.variantId, q)} label={`${item.name}, ${item.pack}`} />
                        <span className="cp-item-price">{formatFcfa(item.price * item.qty)}</span>
                      </div>
                      {problems.map((m) => <p key={m} className="cp-line-alert" role="alert">{m}</p>)}
                    </div>
                    <button type="button" onClick={() => remove(item.variantId)} className="cp-item-x" aria-label={`Retirer ${item.name}, ${item.pack}`} style={{ position: 'absolute', top: '1.8rem', right: '2rem' }}>
                      <IcoClose />
                    </button>
                  </div>
                );
              })}
            </div>

            <TrustBadges />
            <PurchaseTerms />
            <Link href="/shop" className="cp-continue">← Continuer mes achats</Link>
          </div>

          {/* ── Colonne droite ── */}
          <div className="cp-right">
            <AccordionSection icon={<IcoPercent />} title="Code promotionnel" defaultOpen={Boolean(couponCode)}>
              <div className="cp-ship-fields">
                <label className="cp-field-label" htmlFor="cp-coupon">Code (facultatif)</label>
                <input id="cp-coupon" className="cp-text-input" style={{ paddingRight: '1.2rem' }} value={couponCode} maxLength={80} autoCapitalize="characters" placeholder="Saisissez votre code" onChange={(e) => setCouponCode(e.target.value)} />
                <p className="cp-char-count" style={{ textAlign: 'left' }}>Il sera vérifié à la confirmation. Le total affiché reste inchangé.</p>
              </div>
            </AccordionSection>

            <AccordionSection icon={<IcoTruck />} title="Retrait ou transport">
              <div className="cp-ship-fields" role="radiogroup" aria-label="Modalité de transport">
                {FULFILMENTS.map(([value, label, help]) => (
                  <label key={value} className={`cp-opt${fulfilment === value ? ' is-on' : ''}`}>
                    <input type="radio" name="cp-fulfilment" value={value} checked={fulfilment === value} onChange={() => setFulfilment(value)} />
                    <span><strong>{label}</strong><small>{help}</small></span>
                  </label>
                ))}
                {fulfilment === 'transport' && (
                  <>
                    <label className="cp-field-label" htmlFor="cp-place">Lieu de livraison</label>
                    <input id="cp-place" className="cp-text-input" style={{ paddingRight: '1.2rem' }} value={transportNote} maxLength={300} placeholder="Ville, quartier ou adresse" onChange={(e) => setTransportNote(e.target.value)} />
                  </>
                )}
              </div>
            </AccordionSection>

            <AccordionSection icon={<IcoDoc />} title="Précisions sur la commande" defaultOpen={Boolean(orderNote)}>
              <div className="cp-notes-wrap">
                <label className="cp-field-label" htmlFor="cp-note">Note (facultatif)</label>
                <textarea id="cp-note" value={orderNote} onChange={(e) => setOrderNote(e.target.value)} placeholder="Précisions sur vos produits ou votre commande" className="cp-notes-area" rows={4} />
                <p className="cp-char-count">{orderNote.length}/1000 caractères</p>
              </div>
            </AccordionSection>

            <div className="cp-summary">
              <h3 className="cp-summary-title">Récapitulatif</h3>

              {generalIssues.map((i) => <p key={i.message} className="cp-line-alert" role="alert">{i.message}</p>)}
              {check.status === 'error' && <p className="cp-note-info" role="status">Vérification du panier impossible pour le moment. Elle sera refaite à l’envoi de la commande.</p>}

              <div className="cp-totals">
                <div className="cp-total-row"><span>Sous-total</span><span>{formatFcfa(total)}</span></div>
                <div className="cp-total-row"><span>Transport</span><span>À préciser avant l’expédition</span></div>
                <div className="cp-total-row cp-total-bold"><span>Total produits</span><span>{formatFcfa(total)}</span></div>
              </div>

              <p className="cp-tax-note">Disponibilités et conditions confirmées avant tout règlement. Paiement à la livraison ou par Wave.</p>

              {blocked ? (
                <button type="button" className="cp-checkout-btn" disabled aria-disabled="true">
                  {check.status === 'loading' && issues.length === 0 && unavailable.length === 0 ? 'Vérification du panier…' : 'Corrigez votre panier pour continuer'}
                </button>
              ) : (
                <Link href="/checkout" className="cp-checkout-btn">Passer commande</Link>
              )}
              <Link href="/commande" className="cp-quote-link">Transformer mon panier en demande de devis</Link>
              <p className="cp-quote-help">Vos lignes sont reprises sans ressaisie et votre panier n’est pas vidé. Un devis est une offre, pas une commande ferme.</p>
            </div>
          </div>
        </div>
      </div>
      <style>{cpStyles}</style>
    </>
  );
}

/* ── Styles ──────────────────────────────────────────────────── */

const cpStyles = `
  /* page title */
  .cp-page-title {
    font-size: 2.6rem;
    font-weight: 700;
    color: var(--color-heading);
    margin-bottom: 8rem;
  }

  /* ── empty state ── */
  .cp-empty-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 4rem 0 3.6rem;
  }
  .cp-return-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: ${ACCENT};
    color: #fff;
    font-size: 1.6rem;
    font-weight: 500;
    padding: 1.3rem 3.6rem;
    border-radius: 9999px;
    text-decoration: none;
    transition: opacity 0.2s;
    margin-bottom: 3.6rem;
  }
  .cp-return-btn:hover { opacity: 0.85; }
  .cp-account-block { text-align: center; }
  .cp-account-heading {
    font-size: 2.2rem;
    font-weight: 700;
    color: var(--color-heading);
    margin-bottom: 0.5rem;
  }
  .cp-account-text { font-size: 1.5rem; color: var(--color-body); }
  .cp-login-link { color: var(--color-heading); text-decoration: underline; }

  /* ── trust badges ── */
  .cp-trust {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.4rem;
    margin: 0;
  }
  .cp-trust-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    border: 1px solid #e8e8e8;
    border-radius: 0.8rem;
    padding: 2.4rem 1.8rem;
    color: #666;
  }
  .cp-trust-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--color-heading);
    margin-top: 1.2rem;
    margin-bottom: 0.5rem;
  }
  .cp-trust-desc {
    font-size: 1.35rem;
    color: ${INK};
  }

  /* ── gift options ── */
  .cp-gift-box {
    border: 1px solid #e8e8e8;
    border-radius: 0.8rem;
    padding: 2rem 2.4rem;
  }
  .cp-gift-heading {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    font-size: 1.65rem;
    font-weight: 700;
    color: var(--color-heading);
    margin-bottom: 1.4rem;
  }
  .cp-gift-label {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 1.5rem;
    color: var(--color-body);
    cursor: pointer;
  }
  .cp-gift-check {
    width: 1.7rem;
    height: 1.7rem;
    flex-shrink: 0;
    cursor: pointer;
    accent-color: ${INK};
  }

  /* ── two-column layout ── */
  .cp-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 30%;
    gap: 2.4rem;
    align-items: start;
  }
  /* 80px gap between left-column sections */
  .cp-left { display: flex; flex-direction: column; gap: 8rem; }

  /* right sidebar: bordered card + sticky */
  .cp-right {
    position: sticky;
    top: 2rem;
    max-height: calc(100vh - 4rem);
    overflow-y: auto;
    border: 1px solid #e5e5e5;
    border-radius: 1rem;
    background: #fff;
    scrollbar-width: none;
  }
  .cp-right::-webkit-scrollbar { display: none; }

  /* ── your cart box ── */
  .cp-cart-box {
    border: 1px solid #e8e8e8;
    border-radius: 0.8rem;
    overflow: hidden;
  }
  .cp-cart-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.8rem 2.4rem;
    border-bottom: 1px solid #e8e8e8;
  }
  .cp-cart-label {
    font-size: 1.65rem;
    font-weight: 700;
    color: var(--color-heading);
  }
  .cp-cart-count {
    font-size: 1.45rem;
    color: #5a564f;
  }

  /* ── cart item row ── */
  .cp-item {
    display: flex;
    gap: 1.8rem;
    padding: 2.2rem 2.4rem 2.2rem 2rem;
    border-bottom: 1px solid #e8e8e8;
  }
  .cp-item:last-child { border-bottom: none; }
  .cp-item-img {
    position: relative;
    width: 10rem;
    height: 11rem;
    flex-shrink: 0;
    background: #f5f5f5;
    border-radius: 0.6rem;
    overflow: hidden;
    display: block;
  }
  .cp-item-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding-right: 3.4rem;
  }
  .cp-item-vendor {
    font-size: 1.25rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${INK};
    margin-bottom: 0.35rem;
  }
  .cp-item-x {
    width: 2.6rem;
    height: 2.6rem;
    flex-shrink: 0;
    border: 1px solid #d0d0d0;
    border-radius: 50%;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #5a564f;
    transition: background 0.18s, border-color 0.18s, color 0.18s;
  }
  .cp-item-x:hover { background: #f5f5f5; border-color: #999; color: #333; }
  .cp-item-name {
    font-size: 1.65rem;
    font-weight: 600;
    color: var(--color-heading);
    line-height: 1.4;
    margin-bottom: 0.35rem;
  }
  .cp-item-attr {
    font-size: 1.45rem;
    color: ${INK};
    line-height: 1.6;
  }
  .cp-item-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
    padding-top: 1.4rem;
  }
  .cp-item-price {
    font-size: 1.75rem;
    font-weight: 600;
    color: var(--color-heading);
  }

  /* ── accordion sections (inside bordered cp-right card) ── */
  .cp-accord {
    border-bottom: 1px solid #e5e5e5;
  }
  .cp-accord:last-of-type {
    border-bottom: none;
  }
  .cp-accord-head {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.9rem;
    padding: 1.7rem 2rem;
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
  }
  .cp-accord-head:hover { background: #fafafa; }
  .cp-accord-icon {
    display: flex;
    align-items: center;
    color: #666;
    flex-shrink: 0;
  }
  .cp-accord-title {
    flex: 1;
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--color-heading);
  }
  .cp-accord-body {
    padding: 0 2rem 2rem;
  }

  /* ── promo code ── */
  .cp-promo-row { display: flex; gap: 0.9rem; align-items: center; }
  .cp-promo-input {
    flex: 1;
    height: 4.4rem;
    border: 1px solid #e0e0e0;
    border-radius: 9999px;
    padding: 0 1.6rem;
    font-size: 1.45rem;
    color: var(--color-heading);
    outline: none;
    font-family: inherit;
    background: #fff;
    min-width: 0;
  }
  .cp-promo-input::placeholder { color: #5a564f; }
  .cp-promo-input:focus { border-color: #bbb; }
  .cp-apply-btn {
    background: ${ACCENT};
    color: #fff;
    font-size: 1.45rem;
    font-weight: 600;
    padding: 0 2.2rem;
    height: 4.4rem;
    border: none;
    border-radius: 9999px;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
    transition: opacity 0.2s;
    font-family: inherit;
  }
  .cp-apply-btn:hover { opacity: 0.85; }

  /* ── estimate shipping ── */
  .cp-ship-fields { display: flex; flex-direction: column; gap: 0.9rem; }
  .cp-field-label {
    font-size: 1.35rem;
    font-weight: 500;
    color: var(--color-heading);
    margin-bottom: 0.1rem;
  }
  .cp-select {
    width: 100%;
    height: 4.2rem;
    border: 1px solid #e0e0e0;
    border-radius: 0.6rem;
    padding: 0 1.2rem;
    font-size: 1.45rem;
    color: #555;
    background: #fff;
    outline: none;
    cursor: pointer;
    font-family: inherit;
  }
  .cp-select:focus { border-color: #bbb; }
  .cp-input-wrap { position: relative; }
  .cp-text-input {
    width: 100%;
    height: 4.2rem;
    border: 1px solid #e0e0e0;
    border-radius: 0.6rem;
    padding: 0 3.8rem 0 1.2rem;
    font-size: 1.45rem;
    color: var(--color-heading);
    outline: none;
    background: #fff;
    font-family: inherit;
  }
  .cp-text-input::placeholder { color: #5a564f; }
  .cp-text-input:focus { border-color: #bbb; }
  .cp-input-icon {
    position: absolute;
    right: 1.2rem;
    top: 50%;
    transform: translateY(-50%);
    color: #5a564f;
    display: flex;
    pointer-events: none;
  }
  .cp-calc-btn {
    width: 100%;
    background: ${ACCENT};
    color: #fff;
    font-size: 1.55rem;
    font-weight: 600;
    height: 4.6rem;
    border: none;
    border-radius: 9999px;
    cursor: pointer;
    transition: opacity 0.2s;
    font-family: inherit;
    margin-top: 0.6rem;
  }
  .cp-calc-btn:hover { opacity: 0.85; }

  /* ── order instructions ── */
  .cp-notes-wrap { display: flex; flex-direction: column; gap: 0.7rem; }
  .cp-notes-area {
    width: 100%;
    border: 1px solid #e0e0e0;
    border-radius: 0.6rem;
    padding: 1.1rem 1.3rem;
    font-size: 1.45rem;
    color: var(--color-heading);
    outline: none;
    resize: vertical;
    font-family: inherit;
    line-height: 1.5;
    background: #fff;
    min-height: 9rem;
  }
  .cp-notes-area:focus { border-color: #bbb; }
  .cp-char-count { font-size: 1.25rem; color: #5a564f; text-align: right; }

  /* ── order summary (bottom of right card) ── */
  .cp-summary {
    padding: 2rem 2rem 2.2rem;
    border-top: 1px solid #e5e5e5;
  }
  .cp-summary-title {
    font-size: 1.7rem;
    font-weight: 700;
    color: var(--color-heading);
    margin-bottom: 1.4rem;
  }
  .cp-ship-msg {
    font-size: 1.45rem;
    color: #666;
    line-height: 1.6;
    margin-bottom: 1.4rem;
  }
  .cp-progress-track {
    position: relative;
    width: 100%;
    height: 0.5rem;
    background: #e8e8e8;
    border-radius: 9999px;
    overflow: visible;
    margin-bottom: 2.8rem;
    margin-top: 0.4rem;
  }
  .cp-progress-fill {
    height: 100%;
    background: #e87070;
    border-radius: 9999px;
    transition: width 0.5s ease;
  }
  .cp-progress-thumb {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 2.8rem;
    height: 2.8rem;
    background: #fff;
    border: 2px solid #e87070;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #e87070;
    transition: left 0.5s ease;
    z-index: 1;
  }
  .cp-totals {
    border-top: 1px solid #e8e8e8;
    padding-top: 1.2rem;
    display: flex;
    flex-direction: column;
    gap: 0;
  }
  .cp-total-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 1.5rem;
    color: #666;
    padding: 0.55rem 0;
  }
  .cp-total-row span:last-child { color: var(--color-heading); }
  .cp-total-bold {
    border-top: 1px solid #e8e8e8;
    margin-top: 0.6rem;
    padding-top: 1rem;
    font-size: 1.65rem;
    font-weight: 700;
  }
  .cp-total-bold span { color: var(--color-heading) !important; font-weight: 700; }
  .cp-tax-note {
    font-size: 1.3rem;
    color: #4a463f;
    margin: 1.1rem 0 1.8rem;
    line-height: 1.4;
  }
  .cp-checkout-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.9rem;
    width: 100%;
    background: ${ACCENT};
    color: #fff;
    font-size: 1.6rem;
    font-weight: 600;
    height: 5.4rem;
    border: none;
    border-radius: 9999px;
    cursor: pointer;
    transition: background 0.2s;
    font-family: inherit;
    letter-spacing: 0.01em;
  }
  .cp-checkout-btn:hover { background: #1b4528; }
  .cp-checkout-btn:focus-visible, .cp-return-btn:focus-visible { outline: 2px solid ${INK}; outline-offset: 3px; }
  .cp-checkout-btn:disabled { background: #d9d9d4; color: #4a463f; cursor: not-allowed; }
  a.cp-checkout-btn { text-decoration: none; }

  /* ── responsive ── */
  @media (max-width: 749px) {
    .cp-layout { grid-template-columns: 1fr; }
    .cp-trust { grid-template-columns: 1fr; }
    .cp-left { gap: 4rem; }
    .cp-right {
      position: static;
      max-height: none;
      overflow-y: visible;
    }
  }
  @media (min-width: 750px) and (max-width: 1023px) {
    .cp-layout { grid-template-columns: minmax(0, 1fr) 28rem; }
  }
  /* ── ajouts MASSASSI-AGRO ── */
  .cp-empty-text { font-size: 1.7rem; color: ${INK}; margin-bottom: 2rem; }
  .cp-item-name { color: ${INK}; text-decoration: none; }
  .cp-item-name:hover { text-decoration: underline; }
  .cp-qty { display: inline-flex; align-items: center; border: 1px solid #ddd; border-radius: 0.6rem; overflow: hidden; }
  .cp-qty button { width: 3.8rem; height: 4rem; border: 0; background: #fff; font-size: 1.8rem; color: ${INK}; cursor: pointer; }
  .cp-qty button:hover:not(:disabled) { background: #f4f4f1; }
  .cp-qty button:disabled { opacity: .35; cursor: not-allowed; }
  .cp-qty input { width: 5.6rem; height: 4rem; border: 0; border-inline: 1px solid #ddd; text-align: center; font-size: 1.5rem; font-family: inherit; color: ${INK}; }
  .cp-qty:focus-within { border-color: ${ACCENT}; }
  .cp-line-alert { margin-top: 1rem; padding: 0.9rem 1.2rem; border-left: 3px solid #b42318; background: #fdf0ee; color: #7a1a10; font-size: 1.35rem; line-height: 1.45; }
  .cp-note-info { margin-bottom: 1rem; padding: 0.9rem 1.2rem; border-left: 3px solid #8a8577; background: #f6f5f1; color: ${INK}; font-size: 1.3rem; line-height: 1.45; }
  .cp-terms-list { margin: 0; padding-left: 1.8rem; display: grid; gap: 0.8rem; font-size: 1.45rem; line-height: 1.55; color: #3d3a35; list-style: disc; }
  .cp-continue { color: ${INK}; font-size: 1.5rem; text-decoration: underline; text-underline-offset: 3px; }
  .cp-opt { display: flex; gap: 1rem; align-items: flex-start; padding: 1.2rem 1.4rem; border: 1px solid #e0e0e0; border-radius: 0.8rem; cursor: pointer; }
  .cp-opt.is-on { border-color: ${ACCENT}; box-shadow: inset 0 0 0 1px ${ACCENT}; }
  .cp-opt input { margin-top: 0.3rem; width: 1.7rem; height: 1.7rem; accent-color: ${ACCENT}; flex-shrink: 0; }
  .cp-opt strong { display: block; font-size: 1.45rem; color: ${INK}; }
  .cp-opt small { display: block; margin-top: 0.3rem; font-size: 1.3rem; line-height: 1.45; color: #4a463f; }
  .cp-opt:focus-within { outline: 2px solid ${INK}; outline-offset: 2px; }
  .cp-total-row span:last-child { text-align: right; }
  .cp-item-price { white-space: nowrap; }
  .cp-quote-link { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 4.8rem; margin-top: 1rem; padding: 0.8rem 1.6rem; border: 1px solid ${ACCENT}; border-radius: 9999px; background: #fff; color: ${ACCENT}; font-size: 1.45rem; font-weight: 600; text-align: center; text-decoration: none; transition: background 0.2s; }
  .cp-quote-link:hover { background: #f1f6f2; }
  .cp-quote-link:focus-visible { outline: 2px solid ${INK}; outline-offset: 3px; }
  .cp-quote-help { margin-top: 0.8rem; font-size: 1.25rem; line-height: 1.45; color: #4a463f; text-align: center; }
  @media (prefers-reduced-motion: reduce) { .cp-opt, .cp-qty button, .cp-checkout-btn { transition: none; } }

  /* ── mobile : aucune colonne ne doit dépasser l'écran ── */
  .cp-left, .cp-right, .cp-cart-box, .cp-item-body { min-width: 0; }
  .cp-item-foot { flex-wrap: wrap; gap: 1rem 1.6rem; }
  @media (max-width: 749px) {
    .cp-layout { grid-template-columns: minmax(0, 1fr); }
    .cp-page-title { font-size: 2.2rem; margin-bottom: 3rem; }
    .cp-item { gap: 1.2rem; padding: 1.6rem 4.4rem 1.6rem 1.4rem; }
    .cp-item-img { flex: 0 0 7rem; }
    .cp-cart-head { padding: 1.4rem; }
    .cp-total-row { gap: 1rem; }
    .cp-total-row span:last-child { max-width: 60%; }
  }
`;
