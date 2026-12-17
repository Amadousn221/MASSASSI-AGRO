'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';

const faqs = [
  {
    q: 'Qui peut acheter chez MASSASSI-AGRO ?',
    a: 'Les professionnels uniquement : grossistes, revendeurs, restaurants et hôtels. Nous ne vendons ni aux particuliers ni au détail.',
  },
  {
    q: 'Les prix peuvent-ils changer ?',
    a: 'Oui. Les prix affichés sur le site sont mis à jour régulièrement et peuvent varier d’une semaine à l’autre. Vous les consultez avant de passer commande.',
  },
  {
    q: 'Y a-t-il un minimum de commande ?',
    a: 'Oui. Nous vendons uniquement en gros, par volume : pas de vente au détail ni à l’unité. Le minimum dépend du produit et du conditionnement, il vous est communiqué avec la confirmation de commande.',
  },
  {
    q: 'Livrez-vous ?',
    a: 'La livraison se fait sur place, au lieu indiqué à la confirmation de la commande. Le transport est organisé et payé par l’acheteur.',
  },
  {
    q: 'Comment régler ma commande ?',
    a: 'Les modalités de règlement vous sont communiquées lors de la validation de votre commande. Le site ne prélève pas de paiement en ligne.',
  },
  {
    q: 'Puis-je passer des commandes régulières ?',
    a: 'Oui, indiquez dans votre demande les produits, les quantités et la fréquence voulue. Nous étudions la demande avec nos fournisseurs et vous répondons.',
  },
];

type FaqProps = {
  items?: { q: string; a: string }[];
  eyebrow?: string;
  title?: string;
  desc?: string;
  contactText?: string;
  white?: boolean;
};

export function FaqSection({
  items = faqs,
  eyebrow = 'Questions fréquentes',
  title = 'Prix, minimum, paiement, livraison',
  desc = 'Les réponses aux questions que posent les acheteurs avant leur première commande.',
  contactText = 'Contactez-nous pour une question sur un produit ou une commande.',
  white = false,
}: FaqProps) {
  /* Un seul élément ouvert ; flèches haut/bas, Début et Fin pour passer d'une question à l'autre */
  const [open, setOpen] = useState<number | null>(0);
  const toggle = (i: number) => setOpen((o) => (o === i ? null : i));
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = items.length - 1;
    const to = e.key === 'ArrowDown' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowUp' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (to === null) return;
    e.preventDefault();
    btns.current[to]?.focus();
  };

  return (
    <section id="faq" className={`faq m-section ${white ? "m-white" : "m-soft"}`} aria-labelledby="faq-title" style={{ scrollMarginTop: 72 }}>
      <div className="container-main faq-grid">
        <div className="faq-head">
          <p className="m-eyebrow">{eyebrow}</p>
          <h2 id="faq-title" className="m-h2 faq-title">{title}</h2>
          <p className="m-lead faq-desc">{desc}</p>
        </div>

        <div className="faq-list">
          {items.map(({ q, a }, i) => {
            const isOpen = open === i;
            return (
              <div key={q} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                <h3 className="faq-q">
                  <button
                    type="button"
                    ref={(el) => { btns.current[i] = el; }}
                    onKeyDown={(e) => onKey(e, i)}
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => toggle(i)}
                  >
                    <span>{q}</span>
                    <Plus size={22} strokeWidth={1.5} aria-hidden="true" className="faq-icon" />
                  </button>
                </h3>
                <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="faq-a">
                  <div className="faq-a-inner">
                    <p>{a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="faq-contact">
          <p className="faq-contact-title">Une autre question ?</p>
          <p className="faq-contact-text">
            {contactText}
          </p>
          <Link href="/pages/contact" className="faq-contact-link">
            Page Contact
          </Link>
        </div>
      </div>

      <style>{`
        .faq {
          --faq-green: #2f6b2f;
          --faq-ink: #1a1a1a;
          --faq-line: rgba(47, 107, 47, 0.28);
        }
        .faq-grid {
          display: grid;
          grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
          grid-template-areas: 'head list' 'contact list';
          grid-template-rows: auto 1fr;
          column-gap: 80px;
        }
        .faq-head { grid-area: head; }
        .faq-list { grid-area: list; border-bottom: 1px solid var(--faq-line); }
        .faq-contact { grid-area: contact; align-self: start; margin-top: 40px; padding-top: 24px; border-top: 1px solid var(--faq-line); max-width: 360px; }

        .faq-title { margin: 12px 0 16px; }
        .faq-desc { margin: 0; }

        .faq-item { border-top: 1px solid var(--faq-line); }
        .faq-q { margin: 0; }
        .faq-q button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          width: 100%;
          padding: 20px 0;
          border: 0;
          background: none;
          text-align: left;
          font: inherit;
          font-size: 17px;
          font-weight: 600;
          line-height: 1.35;
          color: var(--faq-ink);
          cursor: pointer;
          transition: color 200ms ease;
        }
        .faq-q button:hover { color: var(--faq-green); }
        .faq-q button:focus-visible { outline: 3px solid var(--faq-ink); outline-offset: 2px; }
        .faq-icon { flex: none; color: var(--faq-green); transition: transform 250ms ease; }
        .faq-item.is-open .faq-icon { transform: rotate(45deg); }
        .faq-item.is-open .faq-q button { color: var(--faq-green); }

        /* Ouverture fluide : la hauteur s'anime via la grille, sans saut */
        .faq-a { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 280ms ease, visibility 0s linear 280ms; }
        .faq-item.is-open .faq-a { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows 280ms ease, visibility 0s; }
        .faq-a-inner { overflow: hidden; min-height: 0; }
        .faq-a-inner p { margin: 0; padding: 0 48px 22px 0; font-size: 15px; line-height: 1.65; color: var(--faq-ink); }

        .faq-contact-title { margin: 0 0 8px; font-size: 17px; font-weight: 600; color: var(--faq-ink); }
        .faq-contact-text { margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: var(--faq-ink); }
        .faq-contact-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 15px;
          font-weight: 600;
          color: var(--faq-green);
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .faq-contact-link svg { transition: transform 200ms ease; }
        .faq-contact-link:hover svg { transform: translateX(3px); }
        .faq-contact-link:focus-visible { outline: 3px solid var(--faq-ink); outline-offset: 3px; }

        @media (max-width: 900px) {
          .faq-grid { grid-template-columns: 1fr; grid-template-areas: 'head' 'list' 'contact'; grid-template-rows: auto; }
          .faq-head { padding-bottom: 28px; }
          .faq-q button { font-size: 16px; padding: 16px 0; }
          .faq-a-inner p { padding-right: 0; }
          .faq-contact { max-width: none; margin-top: 32px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .faq-a, .faq-item.is-open .faq-a, .faq-icon { transition: none; }
        }
      `}</style>
    </section>
  );
}
