'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { CatalogProduct } from '@/lib/massassi/format';
import { formatFcfa } from '@/lib/massassi/format';
import { useQuoteStore, MAX_QTY, quoteTotal } from '@/store/quoteStore';
import { useQuoteLines } from '@/features/home/massassi/useHydrated';
import { siteContact } from '@/data/siteContact';
import { englishCartName, englishCategory, englishName, englishPack } from './copy';
import { Heart } from 'lucide-react';
import { useMassassiFavorites } from '@/store/massassiFavorites';
import { useHydrated } from '@/features/home/massassi/useHydrated';

export function EnglishProductCard({ product }: { product: CatalogProduct }) {
  const add = useQuoteStore((s) => s.addLine);
  const favorites = useMassassiFavorites((s) => s.items);
  const toggleFavorite = useMassassiFavorites((s) => s.toggle);
  const ready = useHydrated();
  const favorite = ready && favorites.some((item) => item.id === product.id);
  const lowest = product.variants.reduce((best, item) => item.price < best.price ? item : best, product.variants[0]);
  return (
    <article className="en-product-card">
      <div className="en-product-visual"><Link href={`/en/products/${product.slug}`} className="en-product-photo" aria-label={`View ${englishName(product)}`}><Image src={product.image} alt={englishName(product)} fill sizes="(max-width: 600px) 50vw, 25vw" /></Link><button type="button" className="en-product-favorite" aria-label={favorite ? `Remove ${englishName(product)} from favourites` : `Add ${englishName(product)} to favourites`} aria-pressed={favorite} onClick={() => toggleFavorite({ id: product.id, slug: product.slug, name: product.name, image: product.image, category: product.category, price: lowest.price })}><Heart size={19} fill={favorite ? 'currentColor' : 'none'} /></button></div>
      <p className="en-product-category">{englishCategory(product.category)}</p>
      <h3><Link href={`/en/products/${product.slug}`}>{englishName(product)}</Link></h3>
      <p className="en-product-price"><strong>{formatFcfa(lowest.price)}</strong> per {englishPack(lowest.label)}</p>
      <button type="button" onClick={() => { add({ variantId: lowest.id, productId: product.id, name: product.name, pack: lowest.label, price: lowest.price, qty: 1, image: product.image, slug: product.slug }); }}>Order <span aria-hidden="true">→</span></button>
    </article>
  );
}

const categoryOptions = [
  ['All products', ''], ['Fruit', 'Fruits'], ['Vegetables', 'Légumes'],
  ['Cereals', 'Céréales'], ['Honey and oils', 'Miel et huiles'],
] as const;

export function EnglishShop({ products, category = '', query = '' }: { products: CatalogProduct[]; category?: string; query?: string }) {
  const term = query.trim().toLocaleLowerCase();
  const visible = products.filter((p) => p.slug !== 'touloucouna' && (!category || p.category === category) && (!term || `${p.name} ${englishName(p)} ${p.category} ${englishCategory(p.category)}`.toLocaleLowerCase().includes(term)));
  return (
    <>
      <div className="en-shop-hero"><div className="container-main"><h1>Our products</h1><p>Fruit, vegetables, cereals, honey and oils in wholesale quantities, with a minimum order for each product.</p></div></div>
      <section className="container-main en-section" aria-label="Product catalogue">
        <nav className="en-category-nav" aria-label="Product categories">{categoryOptions.map(([label, value]) => <Link key={label} href={value ? `/en/products?category=${encodeURIComponent(value)}` : '/en/products'} aria-current={category === value ? 'page' : undefined}>{label}</Link>)}</nav>
        {visible.length ? <div className="en-products-grid">{visible.map((p) => <EnglishProductCard key={p.id} product={p} />)}</div> : <p>No products in this category at the moment.</p>}
      </section>
    </>
  );
}

export function EnglishProductDetail({ product }: { product: CatalogProduct }) {
  const addLine = useQuoteStore((s) => s.addLine);
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [qty, setQty] = useState(1);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  return (
    <div className="container-main en-product-detail">
      <div className="en-detail-photo"><Image src={product.image} alt={englishName(product)} fill sizes="(max-width: 800px) 100vw, 50vw" /></div>
      <div className="en-detail-copy">
        <Link href="/en/products" className="en-back">← All products</Link>
        <p className="en-product-category">{englishCategory(product.category)}</p>
        <h1>{englishName(product)}</h1>
        <p>Available in wholesale packaging. Choose the pack and quantity that fit your business.</p>
        <label htmlFor="en-pack">Packaging</label>
        <select id="en-pack" value={variantId} onChange={(e) => setVariantId(e.target.value)}>{product.variants.map((v) => <option key={v.id} value={v.id}>{englishPack(v.label)} — {formatFcfa(v.price)}</option>)}</select>
        <label htmlFor="en-qty">Quantity</label>
        <input id="en-qty" type="number" min={1} max={MAX_QTY} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(MAX_QTY, Number(e.target.value) || 1)))} />
        <p className="en-detail-total">Total at displayed price: <strong>{formatFcfa(variant.price * qty)}</strong></p>
        <button className="en-primary" type="button" onClick={() => { addLine({ variantId: variant.id, productId: product.id, name: product.name, pack: variant.label, price: variant.price, qty, image: product.image, slug: product.slug }); }}>Add to basket</button>
        <p className="en-small">We check availability before confirming your order. Transport is arranged and paid for by the buyer.</p>
      </div>
    </div>
  );
}

type Fields = { name: string; company: string; phone: string; email: string; profile: string; need: string; message: string; other: string };
const emptyFields: Fields = { name: '', company: '', phone: '', email: '', profile: '', need: '', message: '', other: '' };

export function EnglishOrderForm() {
  const lines = useQuoteLines();
  const setQty = useQuoteStore((s) => s.setQty);
  const remove = useQuoteStore((s) => s.remove);
  const clear = useQuoteStore((s) => s.clear);
  const orderNote = useQuoteStore((s) => s.orderNote);
  const transportNote = useQuoteStore((s) => s.transportNote);
  const couponCode = useQuoteStore((s) => s.couponCode);
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'fallback' | 'error'>('idle');
  const started = useRef(Date.now());
  useEffect(() => { started.current = Date.now(); }, []);
  const update = (key: keyof Fields) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setFields((prev) => ({ ...prev, [key]: event.target.value }));
  const emailBody = [
    `Name: ${fields.name}`, `Company: ${fields.company}`, `Phone: ${fields.phone}`, `Email: ${fields.email || 'Not provided'}`,
    '', 'Products:', ...lines.map((line) => `- ${englishCartName(line.productId, line.name)}, ${englishPack(line.pack)}: ${line.qty} x ${formatFcfa(line.price)}`),
    '', `Message: ${fields.message || '—'}`,
    `Order note: ${orderNote || '—'}`,
    `Transport information: ${transportNote || '—'}`,
    `Promotional code to check: ${couponCode || '—'}`,
  ].join('\n');
  const mailto = `mailto:${siteContact.email}?subject=${encodeURIComponent('MASSASSI-AGRO order')}&body=${encodeURIComponent(emailBody)}`;
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');
    try {
      const response = await fetch('/api/devis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...fields, lines: lines.map(({ variantId, qty }) => ({ variantId, qty })), orderNote, transportNote, couponCode, website: '', elapsed: Date.now() - started.current }) });
      if (response.ok) { clear(); setFields(emptyFields); setStatus('done'); }
      else setStatus(response.status === 503 ? 'fallback' : 'error');
    } catch { setStatus('error'); }
  };
  return (
    <section id="order" className="container-main en-section en-order-page">
      <div><p className="en-eyebrow">Your order</p><h1>Place an order</h1><p>Select products at the displayed prices. We will check availability and confirm your order.</p><p className="en-small">Wholesale only. A minimum quantity applies to each product. The buyer arranges and pays for transport.</p></div>
      <div>
        <div className="en-order-lines">
          <div className="en-lines-head"><h2>Your selection</h2><Link href="/en/products">Add products</Link></div>
          {lines.length ? <>{lines.map((line) => <div className="en-line" key={line.variantId}><div><strong>{englishCartName(line.productId, line.name)}</strong><small>{englishPack(line.pack)}</small></div><label>Quantity <input type="number" min={1} max={MAX_QTY} value={line.qty} onChange={(e) => setQty(line.variantId, Number(e.target.value))} /></label><button type="button" onClick={() => remove(line.variantId)}>Remove</button><strong>{formatFcfa(line.price * line.qty)}</strong></div>)}<div className="en-total">Total at displayed prices <strong>{formatFcfa(quoteTotal(lines))}</strong></div></> : <p className="en-empty">Your selection is empty. You can also describe what you need in the message.</p>}
        </div>
        {status === 'done' ? <div className="en-message" role="status"><h2>Order sent</h2><p>We will contact you to confirm availability and the next steps.</p><button type="button" onClick={() => setStatus('idle')}>Place another order</button></div> : <form onSubmit={submit} className="en-order-form">
          <div className="en-form-row"><label>Name<input required minLength={2} value={fields.name} onChange={update('name')} autoComplete="name" /></label><label>Company or shop<input required minLength={2} value={fields.company} onChange={update('company')} autoComplete="organization" /></label></div>
          <div className="en-form-row"><label>Phone or WhatsApp<input required type="tel" value={fields.phone} onChange={update('phone')} autoComplete="tel" /></label><label>Email (optional)<input type="email" value={fields.email} onChange={update('email')} autoComplete="email" /></label></div>
          <div className="en-form-row"><label>Your business<select required value={fields.profile} onChange={update('profile')}><option value="">Choose</option><option value="grossiste">Wholesaler or reseller</option><option value="restaurant">Restaurant</option><option value="hotel">Hotel</option><option value="autre">Other business</option></select></label><label>Your need<select required value={fields.need} onChange={update('need')}><option value="">Choose</option><option value="ponctuel">One-time order</option><option value="regulier">Regular supply</option><option value="prix">Price enquiry</option><option value="autre">Other request</option></select></label></div>
          <label>Message (optional)<textarea rows={4} value={fields.message} onChange={update('message')} /></label>
          {status === 'fallback' && <p className="en-message" role="alert">Direct sending is unavailable. Your entry is still here. <a href={mailto}>Open a prepared email</a> to send your order.</p>}
          {status === 'error' && <p className="en-message" role="alert">Your order could not be sent. Please try again or <Link href="/en/contact">contact us</Link>.</p>}
          <button className="en-primary" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send my order'}</button>
        </form>}
      </div>
    </section>
  );
}
