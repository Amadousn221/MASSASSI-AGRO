'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useProfessionalCart, loadPending, savePending, clearPending, type PendingRequest } from '@/store/professionalCartStore';
import { formatXof } from '@/lib/catalogue/presentation';
import { useCartStore } from '@/store/cartStore';
import { QuantitySelector } from '@/components/ui/QuantitySelector';
import { FeaturedSlider } from '@/features/home/components/FeaturedSlider';
import { formatPrice } from '@/utils/formatPrice';
import { FREE_SHIPPING_THRESHOLD, GIFT_WRAP_PRICE } from '@/lib/constants';

const ACCENT = '#c96742';

const SHIP_COUNTRIES = [
  { value: '', label: '---' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'BD', label: 'Bangladesh' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'IN', label: 'India' },
  { value: 'JP', label: 'Japan' },
  { value: 'SG', label: 'Singapore' },
  { value: 'AE', label: 'United Arab Emirates' },
];

/* ── Icons ───────────────────────────────────────────────────── */

function IcoTruck({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="1" y="3" width="14" height="12" rx="1" />
      <path d="M15 8h4l3 3.5V18h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2" />
      <circle cx="18.5" cy="18.5" r="2" />
    </svg>
  );
}

function IcoReturn({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.13" />
    </svg>
  );
}

function IcoShield({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function IcoGift({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

function IcoPercent() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  );
}

function IcoDoc() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

function IcoLock() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function IcoKeyboard() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10" />
    </svg>
  );
}

function IcoClose() {
  return (
    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IcoChevron({ open }: { open: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      style={{ transform: open ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s ease', flexShrink: 0 }}
    >
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

/* ── Shared sub-components ───────────────────────────────────── */

function TrustBadges() {
  const badges = [
    { Icon: IcoTruck, title: 'Free Shipping', desc: 'On orders over $100' },
    { Icon: IcoReturn, title: 'Easy Returns', desc: '30-day return policy' },
    { Icon: IcoShield, title: 'Secure Payment', desc: 'SSL encrypted' },
  ];
  return (
    <div className="cp-trust">
      {badges.map(({ Icon, title, desc }) => (
        <div key={title} className="cp-trust-card">
          <Icon />
          <p className="cp-trust-title">{title}</p>
          <p className="cp-trust-desc">{desc}</p>
        </div>
      ))}
    </div>
  );
}

function GiftOptions({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="cp-gift-box">
      <h3 className="cp-gift-heading">
        <IcoGift /> Gift Options
      </h3>
      <label className="cp-gift-label">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="cp-gift-check"
        />
        <span>
          For <strong>{formatPrice(GIFT_WRAP_PRICE)}</strong> per item, please wrap the products in this order.
        </span>
      </label>
    </div>
  );
}

function AccordionSection({
  icon, title, children, defaultOpen = true,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="cp-accord">
      <button className="cp-accord-head" onClick={() => setOpen(!open)}>
        <span className="cp-accord-icon">{icon}</span>
        <span className="cp-accord-title">{title}</span>
        <IcoChevron open={open} />
      </button>
      <div style={{
        display: 'grid',
        gridTemplateRows: open ? '1fr' : '0fr',
        transition: 'grid-template-rows 320ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      }}>
        <div style={{ overflow: 'hidden' }}>
          <div className="cp-accord-body">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────── */

type Customer = { id: string; business_name: string };
type HistoryItem = { id: string; created_at: string; estimated_subtotal_xof: number | null; snapshot_items: {name:string; packaging_label:string; quantity:number}[] };

export function CartPageContent({ professional = false, requestsEnabled = false, confirmationsEnabled = false }: { professional?: boolean; requestsEnabled?: boolean; confirmationsEnabled?: boolean } = {}) {
  const draft = useProfessionalCart(state=>state.items);
  const removeDraft = useProfessionalCart(state=>state.remove);
  const changeDraft = useProfessionalCart(state=>state.setQuantity);
  const clearDraft = useProfessionalCart(state=>state.clear);
  const [customers,setCustomers] = useState<Customer[]>([]);
  const [actor,setActor] = useState('');
  const [customerId,setCustomerId] = useState('');
  const [pending,setPending] = useState<PendingRequest|null>(null);
  const [accountStatus,setAccountStatus] = useState('checking');
  const [history,setHistory] = useState<HistoryItem[]>([]);
  const [historyError,setHistoryError] = useState(false);
  const [historyVersion,setHistoryVersion] = useState(0);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [receipt,setReceipt] = useState('');
  const inFlight = useRef(false);
  useEffect(()=>{
    if (!professional || !requestsEnabled) return;
    const controller=new AbortController();
    fetch('/api/account/session',{cache:'no-store',signal:controller.signal})
      .then(async res=>{
        if(controller.signal.aborted)return;
        const saved=loadPending();
        setPending(saved);
        if(!res.ok){setAccountStatus(res.status===401?'anonymous':res.status===403?'forbidden':'error');return;}
        const data=await res.json();
        if(controller.signal.aborted)return;
        setCustomers(data.customers);
        setActor(data.user_id);
        setCustomerId(saved && saved.actor===data.user_id && data.customers.some((c:Customer)=>c.id===saved.payload.customer_id)?saved.payload.customer_id:data.customers.length===1?data.customers[0].id:'');
        setAccountStatus('ready');
      }).catch(()=>{if(!controller.signal.aborted){setPending(loadPending());setAccountStatus('error');}});
    return ()=>controller.abort();
  },[professional,requestsEnabled]);
  useEffect(()=>{
    if(!requestsEnabled || !customerId || !actor)return;
    const controller=new AbortController();
    fetch('/api/order-requests?customer='+encodeURIComponent(customerId),{cache:'no-store',signal:controller.signal})
      .then(async res=>{
        if(!res.ok)throw Error('history unavailable');
        const data=await res.json();
        if(!controller.signal.aborted){setHistory(data.requests);setHistoryError(false);}
      }).catch(()=>{if(!controller.signal.aborted){setHistory([]);setHistoryError(true);}});
    return ()=>controller.abort();
  },[requestsEnabled,customerId,actor,historyVersion]);
  const ownPending=!!pending && pending.actor===actor && pending.payload.customer_id===customerId && accountStatus==='ready';
  async function submitRequest(){
    if(inFlight.current || !requestsEnabled || accountStatus!=='ready' || !actor || !customerId || (pending&&!ownPending))return;
    if(!pending&&!draft.length)return;
    inFlight.current=true;setBusy(true);setMessage('');setReceipt('');
    try{
      const saved=loadPending();
      if(saved&&(saved.actor!==actor||saved.payload.customer_id!==customerId)){
        setPending(saved);setMessage('Une demande en attente appartient à un autre compte. Reconnectez-vous avec le compte initial.');return;
      }
      const operation=saved??{actor,payload:{customer_id:customerId,request_key:crypto.randomUUID(),request_items:draft.map(({packaging_id,quantity,expected_amount_xof})=>({packaging_id,quantity,expected_amount_xof}))}};
      savePending(operation);setPending(operation);
      const res=await fetch('/api/order-requests',{method:'POST',headers:{'Content-Type':'application/json','X-Massassi-Actor':operation.actor},body:JSON.stringify(operation.payload),cache:'no-store',signal:AbortSignal.timeout(15000)});
      const data=await res.json();
      if(res.ok&&data.request?.id){
        clearPending();setPending(null);clearDraft();setReceipt(data.request.id);setHistoryVersion(v=>v+1);
      }else if(res.status===409&&data.status==='catalogue_changed'){
        clearPending();setPending(null);setMessage('Les conditions ont changé. Retirez les références concernées et ajoutez-les à nouveau depuis le catalogue.');
      }else if(res.status===409&&data.status==='idempotency_conflict'){
        setMessage('Conflit de référence. Ne soumettez pas une nouvelle demande avant vérification.');
      }else{
        setMessage('Transmission non confirmée. Reconnectez-vous si nécessaire et réessayez avec la même référence.');
      }
    }catch{setMessage('Transmission non confirmée. Réessayez avec la même référence.');}
    finally{setBusy(false);inFlight.current=false;}
  }

  const { items, removeItem, updateQuantity, getSubtotal, getFreeShippingRemaining } = useCartStore();
  const [promoCode, setPromoCode] = useState('');
  const [country, setCountry] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [instructions, setInstructions] = useState('');
  const [giftWrap, setGiftWrap] = useState(false);

  const subtotal = getSubtotal();
  const shippingRemaining = getFreeShippingRemaining();
  const giftTotal = giftWrap ? items.reduce((s, i) => s + i.quantity, 0) * GIFT_WRAP_PRICE : 0;
  const total = subtotal + giftTotal;
  const shippingPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (professional && requestsEnabled) {
    const subtotalXof=draft.every(item=>item.expected_amount_xof!==null)?draft.reduce((sum,item)=>sum+(item.expected_amount_xof??0)*item.quantity,0):null;
    return <>
      <div className="container-main" style={{paddingTop:'3.6rem',paddingBottom:'8rem'}}>
        <h1 className="cp-page-title">Votre panier</h1>
        {receipt && <p role="status" className="cp-account-text" style={{marginBottom:'24px'}}>Demande enregistrée — référence {receipt}. En attente de confirmation.</p>}
        <div className="cp-layout">
          <div className="cp-left">
            <div className="cp-cart-box">
              <div className="cp-cart-head"><span className="cp-cart-label">Votre demande</span><span className="cp-cart-count">{draft.length} références</span></div>
              {!draft.length && !pending && <div className="cp-empty-center"><p>Votre panier est vide.</p><Link className="cp-return-btn" href="/grocery/shop">Voir le catalogue</Link></div>}
              {draft.map(item=><div key={item.packaging_id} className="cp-item" style={{position:'relative'}}>
                <div className="cp-item-body">
                  <Link href={'/grocery/product/'+item.slug} className="cp-item-name">{item.name}</Link>
                  <p className="cp-item-attr">{item.label}</p>
                  <div className="cp-item-foot">
                    {busy||pending||accountStatus==='checking'?<span>Quantité : {item.quantity}</span>:<QuantitySelector value={item.quantity} max={999} onChange={qty=>changeDraft(item.packaging_id,qty)}/>}
                    <span className="cp-item-price">{item.expected_amount_xof===null?'Tarif à confirmer':formatXof(item.expected_amount_xof*item.quantity)}</span>
                  </div>
                </div>
                <button type="button" className="cp-item-x" aria-label={'Retirer '+item.name+' '+item.label} disabled={busy||!!pending||accountStatus==='checking'} onClick={()=>removeDraft(item.packaging_id)}><IcoClose/></button>
              </div>)}
            </div>
            <p className="cp-account-text" style={{marginTop:'16px'}}><Link href="/grocery/shop">Continuer vers le catalogue</Link></p>
            <div className="cp-cart-box" style={{marginTop:'24px'}}>
              <div className="cp-cart-head"><span className="cp-cart-label">Historique des demandes</span></div>
              {customerId && !historyError && history.length===0 && <p style={{padding:'16px'}}>Aucune demande enregistrée.</p>}
              {historyError && <p role="alert" style={{padding:'16px'}}>Historique indisponible.</p>}
              {history.map(order=><div className="cp-item" key={order.id}><div className="cp-item-body">
                <p className="cp-item-name" style={{overflowWrap:'anywhere'}}>{order.id}</p>
                <p className="cp-item-attr">{new Date(order.created_at).toLocaleString('fr-SN',{timeZone:'Africa/Dakar'})} · Demande</p>
                {order.snapshot_items.map((item,index)=><p className="cp-item-attr" key={index}>{item.name} — {item.packaging_label} × {item.quantity}</p>)}
                <p className="cp-item-price">{order.estimated_subtotal_xof===null?'Tarif à confirmer':formatXof(order.estimated_subtotal_xof)}</p>
                {confirmationsEnabled&&<Link className="cp-login-link" href={'/order-offer?request='+encodeURIComponent(order.id)}>Consulter l’offre et le statut</Link>}
              </div></div>)}
            </div>
          </div>
          <div className="cp-right">
            <div className="cp-summary">
              <h2 className="cp-summary-title">Récapitulatif</h2>
              <p className="cp-account-text">Demande non engageante. Tarifs, disponibilité et livraison soumis à confirmation. Aucun paiement.</p>
              {accountStatus==='checking'&&<p>Vérification de votre compte…</p>}
              {accountStatus==='anonymous'&&<Link href="/login" className="cp-login-link">Connectez-vous pour transmettre votre demande</Link>}
              {accountStatus==='forbidden'&&<p role="alert">Aucune entreprise autorisée. <Link href="/login">Mon compte</Link></p>}
              {accountStatus==='error'&&<p role="alert">Compte indisponible. Actualisez la page.</p>}
              {accountStatus==='ready'&&<><label className="cp-field-label" htmlFor="request-customer">Entreprise</label><select id="request-customer" className="cp-select" value={customerId} disabled={busy||!!pending} onChange={e=>{setHistory([]);setHistoryError(false);setCustomerId(e.target.value);}}>
                <option value="">Choisir une entreprise</option>{customers.map(c=><option key={c.id} value={c.id}>{c.business_name}</option>)}
              </select></>}
              <div className="cp-totals"><div className="cp-total-row cp-total-bold"><span>Sous-total indicatif</span><span>{pending?'À vérifier':draft.length===0?'—':subtotalXof===null?'À confirmer':formatXof(subtotalXof)}</span></div></div>
              {pending&&<p role="status" style={{overflowWrap:'anywhere'}}>Demande en attente de vérification. {ownPending?'Réessayez sans créer de doublon.':'Reconnectez-vous avec le compte initial.'}</p>}
              {message&&<p role="alert">{message}</p>}
              <button className="cp-checkout-btn" type="button" disabled={busy||accountStatus!=='ready'||!customerId||(!pending&&!draft.length)|| (!!pending&&!ownPending)} onClick={submitRequest}>{busy?'Transmission…':pending?'Réessayer la demande':'Transmettre la demande'}</button>
            </div>
          </div>
        </div>
      </div>
      <style>{cpStyles + '.cp-checkout-btn:disabled,.cp-item-x:disabled{opacity:.5;cursor:not-allowed}'}</style>
    </>;
  }

  /* ── Empty state ─────────────────────────────────── */
  if (professional || items.length === 0) {
    return (
      <>
        <div className="container-main" style={{ paddingTop: '3.6rem', paddingBottom: '8rem' }}>
          <h1 className="cp-page-title">{professional ? "Votre panier" : "Your Shopping Cart"}</h1>

          <div className="cp-empty-center">
            {professional && <p className="cp-account-text" style={{ marginBottom: 24 }}>Aperçu du panier professionnel. Les commandes seront activées après validation du catalogue.</p>}
            <Link href={professional ? "/grocery/shop" : "/shop"} className="cp-return-btn">{professional ? "Voir le catalogue" : "Return to shop"}</Link>
            {!professional && <div className="cp-account-block">
              <h2 className="cp-account-heading">Have an account?</h2>
              <p className="cp-account-text">
                <Link href="#" className="cp-login-link">Log in</Link>{' '}to check out faster.
              </p>
            </div>}
          </div>

          {!professional && <><TrustBadges />
          <GiftOptions checked={false} onChange={() => {}} /></>}
        </div>

        {!professional && <div style={{ paddingBottom: '8rem' }}>
          <FeaturedSlider title="You may also like" />
        </div>}
        <style>{cpStyles}</style>
      </>
    );
  }

  /* ── Filled cart ─────────────────────────────────── */
  return (
    <>
      <div className="container-main" style={{ paddingTop: '3.6rem', paddingBottom: '8rem' }}>
        <h1 className="cp-page-title">Your Shopping Cart</h1>

        <div className="cp-layout">

          {/* ── Left column ── */}
          <div className="cp-left">

            {/* Cart items box */}
            <div className="cp-cart-box">
              <div className="cp-cart-head">
                <span className="cp-cart-label">Your cart</span>
                <span className="cp-cart-count">{items.length} product{items.length !== 1 ? 's' : ''}</span>
              </div>

              {items.map((item) => (
                <div key={`${item.productId}-${item.variantId}`} className="cp-item" style={{ position: 'relative' }}>
                  <Link href={`/products/${item.slug}`} className="cp-item-img">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="100px"
                      style={{ objectFit: 'contain' }}
                    />
                  </Link>
                  <div className="cp-item-body">
                    {item.vendor && <span className="cp-item-vendor">{item.vendor}</span>}
                    <p className="cp-item-name">{item.name}</p>
                    {item.color && <p className="cp-item-attr">Color:{item.color}</p>}
                    {item.size && item.size !== 'default' && (
                      <p className="cp-item-attr">Size:{item.size}</p>
                    )}
                    <div className="cp-item-foot">
                      <QuantitySelector
                        value={item.quantity}
                        onChange={(qty) => updateQuantity(item.productId, item.variantId, qty)}
                      />
                      <span className="cp-item-price">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="cp-item-x"
                    aria-label="Remove item"
                    style={{ position: 'absolute', top: '1.8rem', right: '2rem' }}
                  >
                    <IcoClose />
                  </button>
                </div>
              ))}
            </div>

            <TrustBadges />
            <GiftOptions checked={giftWrap} onChange={setGiftWrap} />
          </div>

          {/* ── Right sidebar ── */}
          <div className="cp-right">

            {/* Promo code */}
            <AccordionSection icon={<IcoPercent />} title="Promo Code">
              <div className="cp-promo-row">
                <input
                  type="text"
                  placeholder="Enter discount code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="cp-promo-input"
                />
                <button className="cp-apply-btn">Apply</button>
              </div>
            </AccordionSection>

            {/* Estimate shipping */}
            <AccordionSection icon={<IcoTruck size={14} />} title="Estimate Shipping">
              <div className="cp-ship-fields">
                <label className="cp-field-label">Country/region</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="cp-select"
                >
                  {SHIP_COUNTRIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <label className="cp-field-label">Postal/ZIP code</label>
                <div className="cp-input-wrap">
                  <input
                    type="text"
                    placeholder="Postal/ZIP code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="cp-text-input"
                  />
                  <span className="cp-input-icon"><IcoKeyboard /></span>
                </div>
                <button className="cp-calc-btn">Calculate Shipping</button>
              </div>
            </AccordionSection>

            {/* Order instructions */}
            <AccordionSection icon={<IcoDoc />} title="Order Special Instructions" defaultOpen={false}>
              <div className="cp-notes-wrap">
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value.slice(0, 500))}
                  placeholder="Add a note to your order (optional)"
                  className="cp-notes-area"
                  rows={4}
                />
                <p className="cp-char-count">{instructions.length}/500 characters</p>
              </div>
            </AccordionSection>

            {/* Order summary */}
            <div className="cp-summary">
              <h3 className="cp-summary-title">Order Summary</h3>

              <p className="cp-ship-msg">
                {shippingRemaining > 0
                  ? <>{formatPrice(shippingRemaining)} USD away from Free Standard Shipping.</>
                  : 'You qualify for free standard shipping!'
                }
              </p>

              <div className="cp-progress-track">
                <div className="cp-progress-fill" style={{ width: `${shippingPct}%` }} />
                <div className="cp-progress-thumb" style={{ left: `calc(${shippingPct}% - 1.4rem)` }}>
                  <IcoTruck size={11} />
                </div>
              </div>

              <div className="cp-totals">
                <div className="cp-total-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {giftWrap && (
                  <div className="cp-total-row">
                    <span>Gift wrapping</span>
                    <span>{formatPrice(giftTotal)}</span>
                  </div>
                )}
                <div className="cp-total-row cp-total-bold">
                  <span>Total</span>
                  <span>{formatPrice(total)} USD</span>
                </div>
              </div>

              <p className="cp-tax-note">Taxes and shipping calculated at checkout</p>

              <button className="cp-checkout-btn">
                <IcoLock /> Secure Checkout
              </button>
            </div>

          </div>
        </div>
      </div>

      <FeaturedSlider title="You may also like" />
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
    color: ${ACCENT};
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
    accent-color: ${ACCENT};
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
    color: #888;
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
    color: ${ACCENT};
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
    color: #888;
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
    color: ${ACCENT};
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
  .cp-promo-input::placeholder { color: #aaa; }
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
  .cp-text-input::placeholder { color: #aaa; }
  .cp-text-input:focus { border-color: #bbb; }
  .cp-input-icon {
    position: absolute;
    right: 1.2rem;
    top: 50%;
    transform: translateY(-50%);
    color: #aaa;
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
  .cp-char-count { font-size: 1.25rem; color: #aaa; text-align: right; }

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
    color: #aaa;
    margin: 1.1rem 0 1.8rem;
    line-height: 1.4;
  }
  .cp-checkout-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.9rem;
    width: 100%;
    background: #111;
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
  .cp-checkout-btn:hover { background: #2d2d2d; }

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
`;
