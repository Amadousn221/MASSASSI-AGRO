'use client';

import { useId, useState } from 'react';

const FAQ_ITEMS = [
  { question: 'À qui s’adresse MASSASSI-AGRO ?', answer: 'Aux grands acheteurs, grossistes, revendeurs et détaillants qui souhaitent organiser leur approvisionnement en produits agricoles.' },
  { question: 'Comment passer commande ?', answer: 'Le parcours prévu consiste à consulter le catalogue, préparer les quantités souhaitées et transmettre une demande. Les conditions sont ensuite confirmées avant engagement. Les commandes ne sont pas encore ouvertes.' },
  { question: 'Comment fonctionnent les livraisons groupées ?', answer: 'Le modèle prévoit de réunir plusieurs demandes d’une même zone pour organiser une tournée commune, tout en conservant une référence distincte pour chaque commande.' },
  { question: 'Quels sont les jours de livraison ?', answer: 'Les jours et secteurs de livraison à Dakar seront définis à l’issue de la préparation du pilote. Aucun calendrier de livraison n’est encore confirmé.' },
  { question: 'Les prix et les quantités sont-ils confirmés ?', answer: 'Le catalogue actuel est un aperçu. Les tarifs, conditionnements, quantités et disponibilités seront confirmés avant tout engagement.' },
  { question: 'Comment ouvrir un compte professionnel ?', answer: 'Les comptes sont actuellement réservés aux tests et aux invitations. Les inscriptions publiques seront ouvertes lorsque le service sera prêt. Les paiements ne sont pas encore disponibles.' },
];

function FaqAccordion({ items }: { items: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const uid = useId();

  return (
    <div className="gsf-accordion">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        const questionId = uid + '-question-' + i;
        const answerId = uid + '-answer-' + i;
        return (
          <div className={'gsf-item' + (isOpen ? ' gsf-item-open' : '')} key={item.question}>
            <h3 className="gsf-question">
              <button id={questionId} aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenIndex(isOpen ? null : i)} type="button">
                <span>{item.question}</span>
                <span className="gsf-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                    <path d="M5 12h14" />
                    {!isOpen && <path d="M12 5v14" />}
                  </svg>
                </span>
              </button>
            </h3>
            <div id={answerId} aria-labelledby={questionId} role="region" hidden={!isOpen} className="gsf-answer">
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function GroceryShopFAQ() {
  return (
    <section className="gsf-section" aria-labelledby="gsf-title">
      <div className="container-main gsf-layout">
        <div className="gsf-heading">
          <p className="gsf-eyebrow">Questions fréquentes</p>
          <h2 id="gsf-title">Avant votre première commande.</h2>
          <p className="gsf-lead">Tout savoir sur les achats professionnels, les conditions commerciales et les livraisons groupées.</p>
        </div>
        <FaqAccordion items={FAQ_ITEMS} />
      </div>
      <style>{`
        .gsf-section { background: #fff; padding-block: clamp(40px, 6vw, 80px); }
        .gsf-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 30px; align-items: start; }
        .gsf-heading { max-width: 520px; min-width: 0; margin: 0; text-align: left; }
        .gsf-eyebrow { font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #206b49; margin: 0 0 12px; }
        .gsf-heading h2 { color: #202a22; font-size: clamp(29px, 3.5vw, 44px); font-weight: 700; letter-spacing: -.025em; line-height: 1.15; margin: 0 0 14px; }
        .gsf-lead { color: #56635a; font-size: 16px; line-height: 1.65; margin: 0; }
        .gsf-accordion { width: 100%; min-width: 0; display: grid; gap: 10px; }
        .gsf-item { background: #f8faf7; border: 1px solid #e2e8df; border-radius: 8px; min-width: 0; }
        .gsf-item-open { background: #fff; border-color: #9bbba6; }
        .gsf-question { margin: 0; }
        .gsf-question button { display: flex; align-items: center; justify-content: space-between; width: 100%; gap: 16px; padding: 17px 20px; min-height: 60px; border: 0; background: none; text-align: left; color: #202a22; font: inherit; font-size: 16px; line-height: 1.45; font-weight: 600; cursor: pointer; }
        .gsf-icon { display: grid; place-items: center; flex: 0 0 32px; height: 32px; border: 1px solid #dce5db; border-radius: 50%; color: #206b49; }
        .gsf-item-open .gsf-icon { background: #206b49; color: #fff; border-color: #206b49; }
        .gsf-answer { padding: 0 20px 20px; }
        .gsf-answer p { color: #56635a; font-size: 15px; line-height: 1.75; margin: 0; }
        .gsf-question button:focus-visible { outline: 2px solid #206b49; outline-offset: -3px; border-radius: 8px; }
        @media (min-width: 750px) { .gsf-question button { padding: 20px 26px; font-size: 17px; } .gsf-answer { padding: 0 26px 23px; } }
        @media (min-width: 992px) { .gsf-layout { grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); gap: clamp(36px, 5vw, 80px); } }
      `}</style>
    </section>
  );
}
