'use client';

import { useId, useState } from 'react';

const FAQ_ITEMS = [
  {
    question: 'Quelles sont les conditions d’achat ?',
    answer:
      'Avant de vous engager, vérifiez le prix par conditionnement, la quantité disponible, les frais éventuels et le mode de réception. Ces éléments restent à confirmer pour chaque demande.',
  },
  {
    question: 'Y a-t-il une quantité minimale pour acheter en gros ?',
    answer:
      'Aucun minimum général n’est publié. Précisez le nombre de sacs, de caisses ou de kilos souhaité et la fréquence de vos achats.',
  },
  {
    question: 'Comment vérifier la disponibilité d’un produit ?',
    answer:
      'Une fiche au catalogue ne réserve aucun stock. La disponibilité du produit et de son format doit être vérifiée auprès du fournisseur pour la date demandée.',
  },
  {
    question: 'À qui s’adresse MASSASSI-AGRO ?',
    answer:
      'Aux commerces, restaurants, hôtels et acheteurs en gros qui souhaitent organiser leur approvisionnement en produits agricoles.',
  },
  {
    question: 'Comment passer commande ?',
    answer:
      'Le parcours prévu consiste à consulter le catalogue, préparer les quantités souhaitées et transmettre une demande. Les conditions sont ensuite confirmées avant engagement. Les commandes ne sont pas encore ouvertes.',
  },
  {
    question: 'Comment fonctionnent les livraisons groupées ?',
    answer:
      'Le modèle prévoit de réunir plusieurs demandes d’une même zone pour organiser une tournée commune, tout en conservant une référence distincte pour chaque commande.',
  },
  {
    question: 'Quels sont les jours de livraison ?',
    answer:
      'Les jours et secteurs de livraison à Dakar seront définis à l’issue de la préparation du pilote. Aucun calendrier de livraison n’est encore confirmé.',
  },
  {
    question: 'Les prix et les quantités sont-ils confirmés ?',
    answer:
      'Le catalogue actuel est un aperçu. Les tarifs, conditionnements, quantités et disponibilités seront confirmés avant tout engagement.',
  },
  {
    question: 'Comment ouvrir un compte professionnel ?',
    answer:
      'Les comptes sont actuellement réservés aux tests et aux invitations. Les inscriptions publiques seront ouvertes lorsque le service sera prêt. Les paiements ne sont pas encore disponibles.',
  },
  {
    question: 'Comment préparer les achats d’un restaurant ou d’un hôtel ?',
    answer:
      'Indiquez le nombre de couverts, le rythme des services et vos besoins par produit. Signalez les calibres ou degrés de maturité importants pour votre cuisine.',
  },
  {
    question: 'Comment proposer mes produits comme fournisseur ?',
    answer:
      'Préparez une liste des produits, leur provenance, les formats, les volumes et les périodes de récolte. La rubrique Fournisseurs et partenaires détaille les informations utiles. Le dépôt des offres n’est pas ouvert.',
  },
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
          <p className="gsf-lead">Quantités, tarifs, livraison et accès au compte professionnel.</p>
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
