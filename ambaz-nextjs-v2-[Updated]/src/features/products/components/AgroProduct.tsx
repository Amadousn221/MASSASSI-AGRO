'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Boxes, FileText, Tag, Truck } from 'lucide-react';
import { useQuoteStore } from '@/store/quoteStore';
import { agroDescriptions, agroOrigins } from '@/data/agro-descriptions';
import { compactPack, packNoun } from '@/lib/massassi/format';
import { PLACEHOLDER_IMAGE, type ComplementItem } from '@/lib/massassi/complements';
import { hasVolumeTiers } from '@/lib/massassi/order-rules';
import { formatPrice } from '@/utils/formatPrice';
import { indicativeDate, indicativeLabel, indicativeNote } from '@/lib/massassi/catalogue/to-product';
import type { Product } from '@/types/product';

/* Fiche produit MASSASSI-AGRO (vente en gros B2B).
   Toutes les données viennent du produit : conditionnements, prix, disponibilité. Rien n'est écrit en dur par produit.
   Le libellé complet de chaque conditionnement reste utilisé dans le panier ; ici il n'est affiché qu'une fois. */

const PLURAL: Record<string, string> = { sac: 'sacs', carton: 'cartons', caisse: 'caisses', bouteille: 'bouteilles' };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function parts(label: string) {
  const [base, ...rest] = compactPack(label).split(' · ');
  return { base, qual: rest.join(' · ') };
}

export function AgroInfo({ product, activeSize, onSize, quantity, onQuantity, quoteHref = '/commande', longDescription = '' }: {
  product: Product; activeSize: string; onSize: (s: string) => void; quantity: number; onQuantity: (n: number) => void;
  /** Lien du devis (fiche WordPress : le produit est transmis comme besoin libre, jamais comme prix). */
  quoteHref?: string;
  /** Description détaillée (texte brut) des fiches WordPress. */
  longDescription?: string;
}) {
  const addLine = useQuoteStore((s) => s.addLine);
  const [added, setAdded] = useState(false);

  const variants = product.variants;
  const variant = variants.find((v) => v.size === activeSize) ?? variants[0];
  const price = variant?.price ?? product.price;
  const onRequest = !(price > 0);
  const soldOut = !variant || !variant.available || product.availability === 'out-of-stock';
  const canBuy = !onRequest && !soldOut;
  const total = price * quantity;
  const indicative = (product as unknown as { indicative?: Parameters<typeof indicativeLabel>[0] | null }).indicative ?? null;

  const all = variants.map((v) => ({ v, ...parts(v.size) }));
  const bases = new Set(all.map((x) => x.base));
  const sameBase = all.length > 1 && bases.size === 1 && all.every((x) => x.qual);
  const active = parts(variant?.size ?? activeSize);
  const noun = packNoun(variant?.size ?? activeSize);
  const plural = PLURAL[noun] ?? noun;
  const quals = all.map((x) => x.qual);
  const selectorLabel = sameBase
    ? quals.every((q) => /choix/i.test(q)) ? 'Qualité' : quals.every((q) => /calibre/i.test(q)) ? 'Calibre' : 'Variante'
    : 'Conditionnement';

  const isWp = product.id.startsWith('wp-');
  const summary = (isWp ? product.description : agroDescriptions[product.slug]?.short) || `${product.name} proposé en gros pour les professionnels.`;
  const packLine = all.length > 1 && !sameBase ? '' : sameBase ? active.base : `${active.base}${active.qual ? ` · ${active.qual}` : ''}`;
  const origin = agroOrigins[product.slug];
  const tiers = hasVolumeTiers(variants.map((v) => v.sku));

  const add = () => {
    if (!variant || !canBuy) return;
    addLine({ variantId: variant.id, productId: product.id, name: product.name, pack: variant.size, price, qty: quantity, image: product.images[0]?.src, slug: product.slug });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  const setQty = (n: number) => onQuantity(Math.min(9999, Math.max(1, Math.round(n) || 1)));

  return (
    <div className="ap-info">
      <h1 className="ap-title">{product.name}</h1>
      {packLine && <p className="ap-pack">{packLine}</p>}
      {!onRequest && <p className="ap-price">{formatPrice(price)}</p>}
      {onRequest && indicative && (
        <p className="ap-indicative">
          <strong>{indicative.provisional ? 'Prix provisoire' : 'Prix indicatif du marché'} : {indicativeLabel(indicative)}</strong>
          {indicative.provisional ? (
            <span>Prix provisoire : le prix, le conditionnement et la disponibilité sont confirmés dans le devis.</span>
          ) : (
            <span>{indicativeNote(indicative)}Relevé du {indicativeDate(indicative)} sur un site tiers, à titre d’information. Ce n’est pas un tarif MASSASSI-AGRO : le prix, le conditionnement et la disponibilité sont confirmés dans le devis.</span>
          )}
        </p>
      )}
      <p className="ap-summary">{summary}</p>

      {all.length > 1 && (
        <div className="ap-field">
          <p className="ap-label" id="ap-variant-label">{selectorLabel}</p>
          <div role="radiogroup" aria-labelledby="ap-variant-label" className="ap-choices">
            {all.map((x) => {
              const on = x.v.size === variant?.size;
              return (
                <button key={x.v.id} type="button" role="radio" aria-checked={on} className={`ap-choice${on ? ' is-on' : ''}`} onClick={() => onSize(x.v.size)}>
                  {sameBase ? cap(x.qual) : compactPack(x.v.size)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {canBuy ? (
        <>
          <div className="ap-field">
            <p className="ap-label" id="ap-qty-label">Quantité <span>({plural})</span></p>
            <div className="ap-stepper" role="group" aria-labelledby="ap-qty-label">
              <button type="button" aria-label="Diminuer la quantité" onClick={() => setQty(quantity - 1)} disabled={quantity <= 1}>−</button>
              <input type="number" inputMode="numeric" min={1} max={9999} value={quantity} aria-label={`Quantité en ${plural}`} onChange={(e) => setQty(Number(e.target.value))} />
              <button type="button" aria-label="Augmenter la quantité" onClick={() => setQty(quantity + 1)}>+</button>
            </div>
          </div>
          <p className="ap-total" aria-live="polite">Total : <strong>{formatPrice(total)}</strong></p>
          <button type="button" className="ap-cta" onClick={add}>{added ? 'Ajouté au panier' : 'Ajouter au panier'}</button>
          <Link href="/commande" className="ap-quote">Demander un devis pour un volume important</Link>
        </>
      ) : (
        <div className="ap-field">
          {onRequest && !(isWp && product.availability === 'out-of-stock') ? (
            <>
              <Link href={quoteHref} className="ap-cta">Demander un devis</Link>
              <p className="ap-note">Prix, conditionnement et disponibilité sont confirmés dans le devis.</p>
            </>
          ) : (
            <>
              <button type="button" className="ap-cta" disabled aria-disabled>Indisponible</button>
              <Link href={quoteHref} className="ap-quote">Demander un devis</Link>
            </>
          )}
        </div>
      )}

      <div className="ap-acc">
        {longDescription && (
          <details name="ap-acc" open>
            <summary>Description</summary>
            <div className="ap-text">{longDescription.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</div>
          </details>
        )}
        <details name="ap-acc" open={!longDescription}>
          <summary>Caractéristiques du produit</summary>
          <ul>
            <li><span>Catégorie</span>{product.category}</li>
            <li><span>Produit</span>{product.name}</li>
            {variants.length > 0 && <li><span>Conditionnement</span>{sameBase ? active.base : variants.map((v) => compactPack(v.size)).join(' ; ')}</li>}
            {sameBase && <li><span>Qualité</span>{quals.map(cap).join(' ou ')}</li>}
            {origin && <li><span>Origine</span>{origin}</li>}
            <li><span>Disponibilité</span>Selon les arrivages, vérifiée avant confirmation</li>
          </ul>
        </details>
        <details name="ap-acc">
          <summary>Conditions de vente</summary>
          <ul className="ap-plain">
            <li>Vente en gros destinée aux professionnels.</li>
            <li>Montant minimum d’achat pour passer commande.</li>
            {tiers && <li>Tarification dégressive selon les volumes.</li>}
            <li>Conditions commerciales validées avant confirmation de la commande.</li>
            <li>Paiement à la livraison ou par Wave.</li>
          </ul>
        </details>
        <details name="ap-acc">
          <summary>Retrait et livraison</summary>
          <ul className="ap-plain">
            <li>Retrait au point convenu.</li>
            <li>Possibilité d’organiser le transport avec MASSASSI-AGRO.</li>
            <li>Frais de transport à la charge du client.</li>
            <li>Modalités communiquées avant confirmation.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}

const REASSURANCE = [
  { Icon: Boxes, title: 'Vente en gros', text: 'Quantités adaptées aux professionnels.' },
  { Icon: Tag, title: 'Prix selon volume', text: 'Conditions adaptées aux quantités.' },
  { Icon: FileText, title: 'Commande et devis', text: 'Deux parcours selon vos besoins.' },
  { Icon: Truck, title: 'Retrait et livraison', text: 'Transport organisé selon vos besoins.' },
];

export function AgroReassurance() {
  return (
    <section className="ap-reassure" aria-label="Nos conditions">
      <div className="container-main ap-reassure-grid">
        {REASSURANCE.map(({ Icon, title, text }) => (
          <div key={title}>
            <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AgroComplements({ products }: { products: ComplementItem[] }) {
  if (products.length === 0) return null;
  return (
    <section className="ap-comp container-main" aria-labelledby="ap-comp-title">
      <h2 id="ap-comp-title">Complétez votre commande</h2>
      <ul className="ap-comp-grid">
        {products.map((p) => {
          const src = p.image ?? PLACEHOLDER_IMAGE;
          return (
            <li key={p.key}>
              <Link href={p.href}>
                <span className="ap-comp-img">
                  {src.startsWith('/') ? <Image src={src} alt={p.alt} fill sizes="(max-width: 749px) 45vw, 22vw" /> : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={p.alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                  )}
                </span>
                <strong>{p.name}</strong>
                {p.pack && <small>{p.pack}</small>}
                {p.price && <span className="ap-comp-price">{p.price}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function AgroProductStyles() {
  return (
    <style>{`
      .ap-info{color:#1c1c1c}
      .ap-title{margin:0 0 6px;font-size:clamp(26px,3vw,32px);font-weight:600;line-height:1.15;letter-spacing:-.02em}
      .ap-pack{margin:0 0 14px;font-size:15px;color:#4a554c}
      .ap-indicative{margin:-6px 0 16px;display:grid;gap:4px;font-size:14px;line-height:1.5;color:#3d473f}.ap-indicative strong{font-weight:600;color:#17432b}.ap-indicative span{font-size:13px;color:#687268}
      .ap-price{margin:0 0 16px;font-size:clamp(24px,2.6vw,28px);font-weight:600;color:#17432b;font-variant-numeric:tabular-nums}
      .ap-summary{margin:0 0 22px;font-size:15px;line-height:1.7;color:#1c1c1c;max-width:56ch}
      .ap-field{margin:0 0 18px}
      .ap-label{margin:0 0 8px;font-size:14px;font-weight:600}
      .ap-label span{font-weight:400;color:#4a554c}
      .ap-choices{display:flex;flex-wrap:wrap;gap:8px}
      .ap-choice{min-height:40px;padding:0 16px;border:1px solid #cfd8cf;border-radius:8px;background:#fff;color:#1c1c1c;font:inherit;font-size:14px;cursor:pointer;transition:border-color .15s,background-color .15s}
      .ap-choice:hover{border-color:#8fa793}
      .ap-choice.is-on{border-color:#17432b;background:#eef4ed;color:#17432b;font-weight:600}
      .ap-choice:focus-visible,.ap-stepper button:focus-visible,.ap-stepper input:focus-visible,.ap-cta:focus-visible,.ap-quote:focus-visible,.ap-acc summary:focus-visible{outline:2px solid #17432b;outline-offset:2px}
      .ap-stepper{display:inline-flex;border:1px solid #cfd8cf;border-radius:8px;overflow:hidden}
      .ap-stepper button{width:42px;height:42px;border:0;background:#fff;color:#1c1c1c;font-size:18px;cursor:pointer}
      .ap-stepper button:hover:not(:disabled){background:#eef4ed}
      .ap-stepper button:disabled{color:#a9b3aa;cursor:default}
      .ap-stepper input{width:64px;height:42px;border:0;border-inline:1px solid #cfd8cf;text-align:center;font:inherit;font-size:15px;font-variant-numeric:tabular-nums;-moz-appearance:textfield}
      .ap-stepper input::-webkit-outer-spin-button,.ap-stepper input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
      .ap-total{margin:0 0 14px;font-size:15px}
      .ap-total strong{font-size:17px;font-variant-numeric:tabular-nums}
      .ap-cta{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;border:0;border-radius:8px;background:#17432b;color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:background-color .15s}
      .ap-cta:hover:not(:disabled){background:#10321f}
      .ap-cta:disabled{background:#d7ddd8;color:#5b665d;cursor:not-allowed}
      a.ap-cta{text-decoration:none}
      .ap-credit{margin:8px 0 0;font-size:12.5px;color:#4a554c}
      .ap-note{margin:10px 0 0;font-size:13px;line-height:1.5;color:#4a554c}
      .ap-text p{margin:0 0 10px;font-size:14px;line-height:1.7}
      .ap-comp-img img{position:absolute;inset:0;width:100%;height:100%}
      .ap-quote{display:inline-block;margin-top:12px;font-size:14px;color:#17432b;text-decoration:underline;text-underline-offset:3px}
      .ap-quote:hover{color:#10321f}
      .ap-acc{margin-top:26px;border-top:1px solid #e3e8e2}
      .ap-acc details{border-bottom:1px solid #e3e8e2}
      .ap-acc summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;font-size:15px;font-weight:600;cursor:pointer;list-style:none}
      .ap-acc summary::-webkit-details-marker{display:none}
      .ap-acc summary::after{content:'+';font-size:20px;font-weight:400;color:#4a554c}
      .ap-acc details[open] summary::after{content:'−'}
      .ap-acc ul{margin:0;padding:0 0 16px;list-style:none;display:grid;gap:8px;font-size:14px;line-height:1.6}
      .ap-acc ul:not(.ap-plain) li{display:grid;grid-template-columns:132px 1fr;gap:12px}
      .ap-acc ul:not(.ap-plain) li span{color:#4a554c}
      .ap-acc .ap-plain li{position:relative;padding-left:16px}
      .ap-acc .ap-plain li::before{content:'';position:absolute;left:0;top:.7em;width:5px;height:5px;border-radius:50%;background:#17432b}
      .ap-reassure{border-block:1px solid #e3e8e2;background:#fff}
      .ap-reassure-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;padding-block:26px}
      .ap-reassure-grid>div{display:flex;gap:12px;align-items:flex-start;color:#17432b}
      .ap-reassure h3{margin:0 0 2px;font-size:15px;font-weight:600;color:#1c1c1c}
      .ap-reassure p{margin:0;font-size:13px;line-height:1.5;color:#4a554c}
      .ap-comp{padding-block:clamp(40px,6vw,64px)}
      .ap-comp h2{margin:0 0 24px;font-size:clamp(21px,2.3vw,27px);font-weight:600;letter-spacing:-.02em;color:#1c1c1c}
      .ap-comp-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
      .ap-comp-grid a{display:flex;flex-direction:column;gap:4px;height:100%;color:#1c1c1c;text-decoration:none}
      .ap-comp-img{position:relative;display:block;aspect-ratio:1;margin-bottom:8px;border-radius:8px;background:#f6f8f5;overflow:hidden}
      .ap-comp-img img{object-fit:contain;padding:10px;transition:transform .25s ease}
      .ap-comp-grid a:hover .ap-comp-img img{transform:scale(1.04)}
      .ap-comp-grid strong{font-size:15px;font-weight:500}
      .ap-comp-grid small{font-size:12.5px;color:#4a554c}
      .ap-comp-price{margin-top:2px;font-size:15px;font-weight:600;color:#17432b;font-variant-numeric:tabular-nums}
      .pdp-gallery-agro .pdp-main-image-wrap{background:#fff;border:1px solid #eef1ed;border-radius:8px}
      @media (max-width:991px){.ap-reassure-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media (max-width:749px){
        .pdp-gallery-agro .pdp-main-image-wrap{height:clamp(280px,86vw,440px)!important}
        .ap-comp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}
        .ap-acc ul:not(.ap-plain) li{grid-template-columns:112px 1fr}
      }
      @media (max-width:479px){.ap-reassure-grid{grid-template-columns:1fr;gap:16px;padding-block:20px}}
      @media (prefers-reduced-motion:reduce){.ap-choice,.ap-cta,.ap-comp-img img{transition:none}}
    `}</style>
  );
}
