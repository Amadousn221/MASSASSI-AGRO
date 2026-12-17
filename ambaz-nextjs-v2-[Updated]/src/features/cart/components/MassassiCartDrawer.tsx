'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PenLine, Tag, Truck, X } from 'lucide-react';
import { formatFcfa } from '@/lib/massassi/format';
import { englishCartName, englishPack } from '@/features/english/copy';
import { useQuoteLines } from '@/features/home/massassi/useHydrated';
import { MAX_QTY, quoteTotal, useQuoteStore } from '@/store/quoteStore';
import './massassi-cart.css';

export function MassassiCartDrawer() {
  const [activeTab, setActiveTab] = useState<'note' | 'transport' | 'coupon' | null>(null);
  const pathname = usePathname() ?? '/';
  const english = pathname === '/en' || pathname.startsWith('/en/');
  const lines = useQuoteLines();
  const open = useQuoteStore((s) => s.isDrawerOpen);
  const close = useQuoteStore((s) => s.closeDrawer);
  const setQty = useQuoteStore((s) => s.setQty);
  const remove = useQuoteStore((s) => s.remove);
  const orderNote = useQuoteStore((s) => s.orderNote);
  const transportNote = useQuoteStore((s) => s.transportNote);
  const couponCode = useQuoteStore((s) => s.couponCode);
  const setOrderNote = useQuoteStore((s) => s.setOrderNote);
  const setTransportNote = useQuoteStore((s) => s.setTransportNote);
  const setCouponCode = useQuoteStore((s) => s.setCouponCode);
  const shopHref = english ? '/en/products' : '/shop';
  const orderHref = english ? '/en/order' : '/commande';

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); };
  }, [open, close]);

  return <>
    <div className={`ma-cart-overlay${open ? ' is-open' : ''}`} onClick={close} aria-hidden="true" />
    <aside className={`ma-cart${open ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label={english ? 'Your basket' : 'Votre panier'} aria-hidden={!open}>
      <div className="ma-cart-head"><h2>{english ? 'Your basket' : 'Votre panier'}</h2><button type="button" onClick={close} aria-label={english ? 'Close basket' : 'Fermer le panier'}><X size={22} /></button></div>
      <div className="ma-cart-scroll">
        {lines.length ? lines.map((line) => <div className="ma-cart-line" key={line.variantId}>
          <Link href={line.slug ? `${english ? '/en/products' : '/products'}/${line.slug}` : shopHref} onClick={close} className="ma-cart-image"><Image src={line.image ?? '/massassi/products/placeholder.svg'} alt="" fill sizes="88px" /></Link>
          <div className="ma-cart-line-content">
            <h3>{english ? englishCartName(line.productId, line.name) : line.name}</h3>
            <p>{english ? englishPack(line.pack) : line.pack}</p>
            <strong>{formatFcfa(line.price)}</strong>
            <div className="ma-cart-line-controls"><div className="ma-cart-stepper"><button type="button" onClick={() => setQty(line.variantId, Math.max(1, line.qty - 1))} aria-label={english ? 'Decrease quantity' : 'Diminuer la quantité'}>−</button><span>{line.qty}</span><button type="button" onClick={() => setQty(line.variantId, Math.min(MAX_QTY, line.qty + 1))} aria-label={english ? 'Increase quantity' : 'Augmenter la quantité'}>+</button></div><button type="button" className="ma-cart-remove" onClick={() => remove(line.variantId)}>{english ? 'Remove' : 'Retirer'}</button></div>
          </div>
        </div>) : <div className="ma-cart-empty"><p>{english ? 'Your basket is empty.' : 'Votre panier est vide.'}</p><Link href={shopHref} onClick={close}>{english ? 'Browse products' : 'Voir les produits'}</Link></div>}
      </div>
      {lines.length > 0 && <div className="ma-cart-bottom">
        <div className="ma-cart-tabs" role="group" aria-label={english ? 'Order options' : 'Options de commande'}>
          {([
            { key: 'note', Icon: PenLine, label: 'Note' },
            { key: 'transport', Icon: Truck, label: english ? 'Shipping' : 'Transport' },
            { key: 'coupon', Icon: Tag, label: 'Coupon' },
          ] as const).map(({ key, Icon, label }) => <button key={key} type="button" aria-expanded={activeTab === key} onClick={() => setActiveTab(activeTab === key ? null : key)}><Icon size={22} strokeWidth={1.6} /><span>{label}</span>{((key === 'note' && orderNote) || (key === 'transport' && transportNote) || (key === 'coupon' && couponCode)) && <i aria-label={english ? 'Filled' : 'Renseigné'} />}</button>)}
        </div>
        {activeTab && <div className="ma-cart-panel">
          {activeTab === 'note' && <><label htmlFor="ma-cart-note">{english ? 'Note for your order' : 'Note pour votre commande'}</label><textarea id="ma-cart-note" value={orderNote} onChange={(event) => setOrderNote(event.target.value)} maxLength={1000} rows={3} placeholder={english ? 'Additional information about your products' : 'Précisions sur vos produits ou votre commande'} /><small>{english ? 'This note will be sent with your order.' : 'Cette note sera transmise avec votre commande.'}</small></>}
          {activeTab === 'transport' && <><p>{english ? 'The buyer arranges and pays for transport. The handover location is confirmed with your order.' : 'Le transport est organisé et payé par l’acheteur. Le lieu de remise est confirmé avec la commande.'}</p><label htmlFor="ma-cart-transport">{english ? 'Preferred handover location (optional)' : 'Lieu de remise souhaité (facultatif)'}</label><input id="ma-cart-transport" value={transportNote} onChange={(event) => setTransportNote(event.target.value)} maxLength={500} placeholder={english ? 'Location or practical details' : 'Lieu ou indication pratique'} /></>}
          {activeTab === 'coupon' && <><label htmlFor="ma-cart-coupon">{english ? 'Promotional code' : 'Code promotionnel'}</label><input id="ma-cart-coupon" value={couponCode} onChange={(event) => setCouponCode(event.target.value)} maxLength={80} autoCapitalize="characters" placeholder={english ? 'Enter your code' : 'Saisissez votre code'} /><small>{english ? 'We will check this code when confirming your order. The displayed total remains unchanged.' : 'Nous vérifierons ce code à la confirmation. Le total affiché reste inchangé.'}</small></>}
        </div>}
        <div className="ma-cart-subtotal"><span>{english ? 'Subtotal' : 'Sous-total'}</span><strong>{formatFcfa(quoteTotal(lines))}</strong></div><p>{english ? 'Availability is checked before your order is confirmed.' : 'La disponibilité est vérifiée avant la validation de votre commande.'}</p><div className="ma-cart-actions"><button type="button" onClick={close}>{english ? 'Continue shopping' : 'Continuer mes achats'}</button><Link href={orderHref} onClick={close}>{english ? 'Place order' : 'Passer commande'}</Link></div></div>}
    </aside>
  </>;
}
