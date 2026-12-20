'use client';

import { useState } from 'react';

type Group = { id: 'pro' | 'part'; label: string; items: [string, string][] };

const groups: Group[] = [
  {
    id: 'pro',
    label: 'Professionnels',
    items: [
      ['Comment passer une commande ?', 'Choisissez vos produits et vos quantités, puis envoyez votre panier avec vos coordonnées. Nous vérifions les disponibilités et vous confirmons les conditions.'],
      ['Quel est le minimum de commande ?', 'Nous vendons en gros : chaque produit se commande en conditionnement entier. Un montant minimum d’achat s’applique au panier pour passer commande.'],
      ['Les prix peuvent-ils changer ?', 'Oui. Les prix affichés sont mis à jour régulièrement et peuvent varier d’une semaine à l’autre. Vous les consultez avant de commander.'],
      ['Les prix diminuent-ils selon les volumes ?', 'Les prix du catalogue sont affichés par conditionnement et ne varient pas automatiquement selon la quantité. Pour un gros volume, indiquez vos quantités dans une demande de devis : nous étudions les conditions avec vous.'],
      ['Comment demander un devis ?', 'Depuis le formulaire de commande, avec les produits de votre panier ou en décrivant produits, quantités et fréquence. Nous revenons vers vous avec notre réponse.'],
      ['Comment fonctionne la livraison ?', 'Après confirmation, vous enlevez la marchandise avec votre transporteur, ou nous organisons le transport. Les frais de transport sont à votre charge et précisés avant l’expédition.'],
      ['Puis-je commander régulièrement ?', 'Oui. Indiquez les produits, les quantités et la fréquence souhaitée dans votre demande. Nous revenons vers vous pour en convenir.'],
    ],
  },
  {
    id: 'part',
    label: 'Particuliers',
    items: [
      ['Puis-je commander en tant que particulier ?', 'MASSASSI-AGRO vend en gros, uniquement aux professionnels : grossistes, détaillants, restaurants, hôtels et établissements professionnels. Si vous achetez pour votre activité, vous pouvez commander.'],
      ['Puis-je acheter en petite quantité ?', 'Non. Nous ne vendons pas au détail ni à l’unité. Chaque produit se commande avec un minimum, selon son conditionnement.'],
      ['Quels sont les conditionnements disponibles ?', 'Selon le produit : sac, carton, caisse ou bouteille, vendus entiers. Le conditionnement figure sur chaque fiche produit, à côté du prix.'],
      ['Puis-je retirer ma commande sur place ?', 'Le retrait est proposé aux clients professionnels, après confirmation de leur commande. Vous venez avec votre transporteur, ou nous organisons le transport à vos frais.'],
    ],
  },
];

export function FaqTabs() {
  const [active, setActive] = useState<Group['id']>('pro');
  const group = groups.find((g) => g.id === active) ?? groups[0];
  const other = (id: Group['id']) => (id === 'pro' ? 'part' : 'pro');

  return (
    <div className="ho-faq-list">
      <div className="ho-faq-tabs" role="tablist" aria-label="Type de client">
        {groups.map((g) => (
          <button
            key={g.id}
            id={`ho-faq-tab-${g.id}`}
            type="button"
            role="tab"
            aria-selected={g.id === active}
            aria-controls="ho-faq-panel"
            tabIndex={g.id === active ? 0 : -1}
            className={g.id === active ? 'is-active' : ''}
            onClick={() => setActive(g.id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                setActive(other(g.id));
                requestAnimationFrame(() => document.getElementById(`ho-faq-tab-${other(g.id)}`)?.focus());
              }
            }}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div id="ho-faq-panel" role="tabpanel" aria-labelledby={`ho-faq-tab-${active}`} key={active} className="ho-faq-panel">
        {group.items.map(([q, a]) => (
          <details key={q} name={`ho-faq-${active}`}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
