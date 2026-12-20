'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ClipboardList, MessageSquareText, PackageCheck, Send, ShoppingBasket, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type Step = [LucideIcon, string, string];
type Path = { id: 'direct' | 'devis'; label: string; cta: string; href: string; steps: Step[] };

const paths: Path[] = [
  {
    id: 'direct',
    label: 'Commande directe',
    cta: 'Commandez directement',
    href: '/shop',
    steps: [
      [ShoppingBasket, 'Choisissez vos produits', 'Sélectionnez conditionnements et quantités dans le catalogue.'],
      [Send, 'Envoyez votre commande', 'Renseignez vos coordonnées et transmettez votre panier.'],
      [ShieldCheck, 'Recevez la confirmation', 'Nous vérifions les disponibilités et confirmons les conditions.'],
      [PackageCheck, 'Récupérez vos marchandises', 'Enlèvement avec votre transporteur, ou transport organisé à vos frais.'],
    ],
  },
  {
    id: 'devis',
    label: 'Demande de devis',
    cta: 'Demandez un devis',
    href: '/commande',
    steps: [
      [ClipboardList, 'Décrivez votre besoin', 'Produits, volumes, fréquence : depuis votre panier ou en texte libre.'],
      [Send, 'Envoyez la demande', 'Renseignez vos coordonnées. Un devis est une offre, pas une commande ferme.'],
      [MessageSquareText, 'Recevez notre réponse', 'Nous étudions votre demande et revenons vers vous avec nos conditions.'],
      [PackageCheck, 'Récupérez après accord', 'Une fois les conditions confirmées, la marchandise est enlevée ou livrée.'],
    ],
  },
];

export function OrderJourney() {
  const [active, setActive] = useState<Path['id']>('direct');
  const path = paths.find((p) => p.id === active) ?? paths[0];
  const tabsRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = tabsRef.current;
    const btn = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    const pill = el?.querySelector<HTMLElement>('.ho-tabs-pill');
    if (btn && pill) {
      pill.style.width = btn.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
    }
  }, [active]);
  const other = (id: Path['id']) => (id === 'direct' ? 'devis' : 'direct');

  return (
    <div className="ho-journey">
      <div ref={tabsRef} className="ho-tabs" role="tablist" aria-label="Parcours de commande" data-active={active}>
        <span className="ho-tabs-pill" aria-hidden="true" />
        {paths.map((p) => (
          <button
            key={p.id}
            id={`ho-tab-${p.id}`}
            type="button"
            role="tab"
            aria-selected={p.id === active}
            aria-controls="ho-journey-panel"
            tabIndex={p.id === active ? 0 : -1}
            className={p.id === active ? 'is-active' : ''}
            onClick={() => setActive(p.id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                setActive(other(p.id));
                requestAnimationFrame(() => document.getElementById(`ho-tab-${other(p.id)}`)?.focus());
              }
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div id="ho-journey-panel" role="tabpanel" aria-labelledby={`ho-tab-${active}`} key={active} className="ho-panel">
        <ol className="ho-road">
          {path.steps.map(([Icon, title, text], i) => (
            <li key={title} style={{ ['--i' as string]: i }}>
              <span className="ho-node">
                <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="ho-step-n">Étape {String(i + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="ho-journey-cta" key={active}>
        <Link href={path.href} className="ho-button">{path.cta} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
