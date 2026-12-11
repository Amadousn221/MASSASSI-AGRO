'use client';

import { useId, useState } from 'react';

const FAQ_ITEMS = [
  {
    "question": "À qui s’adresse MASSASSI-AGRO ?",
    "answer": "Nous nous adressons aux professionnels qui achètent des fruits et légumes en gros : grossistes revendeurs, détaillants, commerçants, restaurants et hôtels au Sénégal."
  },
  {
    "question": "Puis-je commander plusieurs produits à la fois ?",
    "answer": "Oui. Vous pouvez réunir plusieurs produits dans une même commande, sous réserve des disponibilités et des conditions de commande applicables."
  },
  {
    "question": "Y a-t-il un minimum de commande ?",
    "answer": "Oui. Les conditions minimales de commande vous sont précisées lors de l’étude de votre demande. Plusieurs produits peuvent être regroupés pour atteindre ce minimum."
  },
  {
    "question": "Comment connaître les prix ?",
    "answer": "Transmettez-nous les produits et les quantités souhaités. Nous vous communiquerons une proposition tenant compte des disponibilités et des conditions du marché."
  },
  {
    "question": "MASSASSI-AGRO assure-t-elle la livraison ?",
    "answer": "L’enlèvement et le transport des marchandises sont organisés et payés par le client. Le lieu et les modalités de mise à disposition sont précisés avant confirmation de la commande."
  },
  {
    "question": "Comment régler ma commande ?",
    "answer": "La commande peut être confirmée par un paiement intégral ou un acompte, selon les conditions convenues. Les modalités vous sont précisées avec votre proposition."
  },
  {
    "question": "Le service de commande est-il ouvert ?",
    "answer": "Le canal de contact et les commandes sont en préparation. Le formulaire permet uniquement de copier un brouillon ; aucun paiement ni envoi réel ne sont effectués."
  }
  ,{ question: 'D’où viennent les produits ?', answer: 'L’origine dépend de chaque produit et vous est précisée lorsqu’elle est confirmée.' }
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
              <button
                id={questionId}
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                type="button"
              >
                <span>{item.question}</span>
                <span className="gsf-icon" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  >
                    <path d="M5 12h14" />
                    {!isOpen && <path d="M12 5v14" />}
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={answerId}
              aria-labelledby={questionId}
              role="region"
              aria-hidden={!isOpen}
              className="gsf-answer"
            >
              <div>
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function GroceryShopFAQ() {
  return (
    <section className="gsf-section field" id="faq" aria-labelledby="gsf-title">
      <div className="field-wrap gsf-layout">
        <div className="gsf-heading">
          <p className="gsf-eyebrow">Questions fréquentes</p>
          <h2 id="gsf-title">Vos questions sur les achats</h2>
          <p className="gsf-lead">Volumes, prix, paiement et enlèvement des marchandises.</p>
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
        .gsf-accordion { width: 100%; min-width: 0; display: grid; gap: 0; border-top: 1px solid #dce2dc; }
        .gsf-item { background: transparent; border: 0; border-bottom: 1px solid #dce2dc; min-width: 0; }
        .gsf-question { margin: 0; }
        .gsf-question button { display: flex; align-items: center; justify-content: space-between; width: 100%; gap: 16px; padding: 18px 0; min-height: 60px; border: 0; background: none; text-align: left; color: #202a22; font: inherit; font-size: 16px; line-height: 1.45; font-weight: 600; cursor: pointer; }
        .gsf-icon { display: grid; place-items: center; flex: 0 0 24px; height: 24px; color: #206b49; }
        .gsf-answer { padding: 0 32px 20px 0; }
        .gsf-answer p { color: #56635a; font-size: 15px; line-height: 1.75; margin: 0; }
        .gsf-question button:focus-visible { outline: 2px solid #206b49; outline-offset: -2px; }
        @media (min-width: 750px) { .gsf-question button { padding: 20px 0; font-size: 17px; } .gsf-answer { padding: 0 32px 23px 0; } }
        @media (min-width: 992px) { .gsf-layout { grid-template-columns: minmax(0, .85fr) minmax(0, 1.15fr); gap: clamp(36px, 5vw, 80px); } }
      `}</style>
    </section>
  );
}
