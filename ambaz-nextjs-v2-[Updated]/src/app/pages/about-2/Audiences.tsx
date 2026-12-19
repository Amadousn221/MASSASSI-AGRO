'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Boxes, Check, ClipboardCheck, FileText, Layers, Leaf, Repeat, ShoppingBasket, Store, Tag, Truck, UsersRound, UtensilsCrossed } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type Profile = {
  id: string; label: string; Icon: LucideIcon; title: string; text: string; detail: string; examples: string[];
  image: string; alt: string; benefits: [LucideIcon, string, string][];
};

/* Faits validés uniquement : vente en gros aux professionnels, minimum par produit, prix affichés,
   disponibilités vérifiées, devis possible, transport à la charge du client. */
const profiles: Profile[] = [
  {
    id: 'gros',
    label: 'Grossistes',
    Icon: UsersRound,
    title: 'Des volumes pour alimenter vos circuits de revente',
    text: 'Vous achetez en quantité et vous revendez. Vous commandez plusieurs références à la fois, par conditionnement entier.',
    detail: 'Vous regroupez vos références et vos quantités dans un même panier, ou dans une demande de devis pour les gros volumes. Nous vérifions les disponibilités, puis nous vous confirmons les conditions de la commande.',
    examples: ['Grossistes alimentaires', 'Revendeurs de marchés', 'Distributeurs professionnels', 'Acheteurs en volume'],
    image: '/massassi/editorial/wholesale-customer.webp',
    alt: 'Professionnels au marché de gros de fruits et légumes',
    benefits: [
      [Layers, 'Plusieurs références', 'Un seul panier pour tout votre approvisionnement.'],
      [Boxes, 'Minimum par produit', 'Communiqué avant la confirmation de commande.'],
      [FileText, 'Devis sur demande', 'Pour vos gros volumes et besoins particuliers.'],
    ],
  },
  {
    id: 'commerce',
    label: 'Commerces',
    Icon: Store,
    title: 'Un réassort régulier pour vos étals et vos rayons',
    text: 'Vous renouvelez vos stocks souvent. Vous consultez les prix, composez votre commande et nous la transmettez en ligne.',
    detail: 'Les tarifs sont consultables par conditionnement avant de commander. Après réception de votre commande, nous vérifions les disponibilités et nous vous communiquons le minimum applicable à chaque produit.',
    examples: ['Épiceries et supérettes', 'Primeurs', 'Commerçants de marchés', 'Détaillants alimentaires'],
    image: '/massassi/editorial/market-delivery.webp',
    alt: 'Étal de fruits et légumes sur un marché',
    benefits: [
      [Tag, 'Prix avant commande', 'Affichés par conditionnement, mis à jour régulièrement.'],
      [ShoppingBasket, 'Commande en ligne', 'Vous composez votre panier à votre rythme.'],
      [Repeat, 'Commandes régulières', 'Indiquez produits, quantités et fréquence.'],
    ],
  },
  {
    id: 'resto',
    label: 'Restauration',
    Icon: UtensilsCrossed,
    title: 'Des produits frais pour vos cuisines',
    text: 'Vous cuisinez pour vos clients. Vous commandez les fruits et légumes dont votre activité a besoin, et nous confirmons les disponibilités.',
    detail: 'Fruits, légumes, céréales, miel et huiles sont réunis dans un même catalogue. Vous enlevez avec votre transporteur, ou nous organisons la livraison ; les frais sont précisés avant l’expédition.',
    examples: ['Restaurants', 'Hôtels', 'Traiteurs', 'Cuisines professionnelles'],
    image: '/massassi/editorial/produce-delivery.webp',
    alt: 'Caisses de produits frais destinées aux professionnels',
    benefits: [
      [ClipboardCheck, 'Disponibilités confirmées', 'Vérifiées avant toute confirmation.'],
      [Truck, 'Enlèvement ou livraison', 'Transport organisé possible, frais précisés avant expédition.'],
      [Leaf, 'Gamme complète', 'Fruits, légumes, céréales, miel et huiles.'],
    ],
  },
];

export function Audiences() {
  const [active, setActive] = useState(profiles[0].id);
  const p = profiles.find((x) => x.id === active) ?? profiles[0];

  const move = (dir: 1 | -1) => {
    const i = profiles.findIndex((x) => x.id === active);
    const next = profiles[(i + dir + profiles.length) % profiles.length];
    setActive(next.id);
    requestAnimationFrame(() => document.getElementById(`a2-tab-${next.id}`)?.focus());
  };

  return (
    <div className="a2-aud">
      <div className="a2-tabs" role="tablist" aria-label="Profils de clients">
        {profiles.map((x) => (
          <button
            key={x.id}
            id={`a2-tab-${x.id}`}
            type="button"
            role="tab"
            aria-selected={x.id === active}
            aria-controls="a2-aud-panel"
            tabIndex={x.id === active ? 0 : -1}
            className={x.id === active ? 'is-active' : ''}
            onClick={() => setActive(x.id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
              if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
            }}
          >
            <x.Icon size={17} strokeWidth={1.5} aria-hidden="true" />
            <span>{x.label}</span>
          </button>
        ))}
      </div>
      <div id="a2-aud-panel" role="tabpanel" aria-labelledby={`a2-tab-${active}`} key={active} className="a2-aud-panel">
        <div className="a2-aud-photo">
          <Image src={p.image} alt={p.alt} fill sizes="(max-width: 850px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
        </div>
        <div className="a2-aud-copy">
          <h3>{p.title}</h3>
          <p>{p.text}</p>
          <p>{p.detail}</p>
          <ul>
            {p.examples.map((e) => <li key={e}><Check size={15} strokeWidth={1.75} aria-hidden="true" />{e}</li>)}
          </ul>
          <div className="a2-links">
            <Link href="/shop" className="a2-link">Voir les produits <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link href="/devenir-client" className="a2-link">Devenir client <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>
        <ul className="a2-aud-benefits">
          {p.benefits.map(([Icon, t, d]) => (
            <li key={t}>
              <span aria-hidden="true"><Icon size={17} strokeWidth={1.5} /></span>
              <div><strong>{t}</strong><span>{d}</span></div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
