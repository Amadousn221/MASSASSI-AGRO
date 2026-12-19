'use client';

import { useState } from 'react';
import Image from 'next/image';
import { BadgeCheck, ClipboardCheck, FileText, Handshake, Leaf, MonitorSmartphone, PackageCheck, RefreshCcw, Scale, Sprout, Store, UsersRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type Item = [LucideIcon, string, string];
type Group = { id: string; label: string; Icon: LucideIcon; title: string; image: string; alt: string; items: Item[] };

/* Faits validés uniquement : vente en gros aux professionnels, minimum par produit, prix affichés,
   disponibilités vérifiées avant validation, devis possible. */
const groups: Group[] = [
  {
    id: 'produits',
    label: 'Produits',
    Icon: Sprout,
    title: 'Des produits décrits et des commandes cadrées',
    image: '/massassi/editorial/produce-preparation.webp',
    alt: 'Préparation de fruits et légumes en caisses',
    items: [
      [Leaf, 'Qualité des produits', 'Nous portons une attention particulière à la qualité et aux caractéristiques des fruits et légumes proposés aux professionnels.'],
      [PackageCheck, 'Conditionnements adaptés', 'Achats en volume, selon les unités et les quantités minimales indiquées pour chaque produit.'],
      [ClipboardCheck, 'Disponibilités vérifiées', 'Chaque commande fait l’objet d’une vérification des disponibilités avant sa validation.'],
    ],
  },
  {
    id: 'conditions',
    label: 'Conditions commerciales',
    Icon: Store,
    title: 'Des conditions lisibles avant de commander',
    image: '/massassi/editorial/business-conversation.webp',
    alt: 'Échange commercial entre professionnels',
    items: [
      [BadgeCheck, 'Informations claires', 'Conditionnements, volumes et conditions commerciales utiles sont précisés avant la confirmation de commande.'],
      [Scale, 'Prix communiqués', 'Les prix sont consultables sur le site et peuvent évoluer selon les disponibilités et les conditions du marché.'],
      [MonitorSmartphone, 'Commandes simplifiées', 'Le parcours en ligne réunit plusieurs références dans une même commande professionnelle.'],
    ],
  },
  {
    id: 'relation',
    label: 'Relation client',
    Icon: UsersRound,
    title: 'Un interlocuteur pour votre approvisionnement',
    image: '/massassi/editorial/supplier-at-work.webp',
    alt: 'Professionnel au travail dans un entrepôt de produits frais',
    items: [
      [Handshake, 'Relations de confiance', 'Nous privilégions des échanges transparents avec les acheteurs professionnels, de la commande à sa confirmation.'],
      [RefreshCcw, 'Approche responsable', 'Nous cherchons à mieux anticiper les besoins et à coordonner les commandes pour limiter les achats inutiles.'],
      [FileText, 'Devis sur demande', 'Pour un gros volume ou un besoin particulier, décrivez produits, quantités et fréquence : nous revenons vers vous.'],
    ],
  },
];

export function Engagements() {
  const [active, setActive] = useState(groups[0].id);
  const g = groups.find((x) => x.id === active) ?? groups[0];

  const move = (dir: 1 | -1) => {
    const i = groups.findIndex((x) => x.id === active);
    const next = groups[(i + dir + groups.length) % groups.length];
    setActive(next.id);
    requestAnimationFrame(() => document.getElementById(`eng-tab-${next.id}`)?.focus());
  };

  return (
    <div className="a2-aud">
      <div className="a2-tabs" role="tablist" aria-label="Domaines d’engagement">
        {groups.map((x) => (
          <button
            key={x.id}
            id={`eng-tab-${x.id}`}
            type="button"
            role="tab"
            aria-selected={x.id === active}
            aria-controls="eng-panel"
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
      <div id="eng-panel" role="tabpanel" aria-labelledby={`eng-tab-${active}`} key={active} className="a2-aud-panel">
        <div className="a2-aud-photo">
          <Image src={g.image} alt={g.alt} fill sizes="(max-width: 850px) 100vw, 50vw" style={{ objectFit: 'cover' }} />
        </div>
        <div className="a2-eng-copy">
          <h3>{g.title}</h3>
          <ul className="a2-eng-items">
            {g.items.map(([Icon, t, d]) => (
              <li key={t}>
                <span aria-hidden="true"><Icon size={17} strokeWidth={1.5} /></span>
                <div><strong>{t}</strong><span>{d}</span></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
