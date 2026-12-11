import { EditorialPage } from '../EditorialPage';
export const metadata={"title":"Votre commande en quatre étapes","description":"Un minimum de commande s’applique ; ses conditions sont précisées lors de l’étude de la demande."};
export default function Page(){return <EditorialPage {...{
  "label": "Comment commander ?",
  "title": "Votre commande en quatre étapes",
  "lead": "Un minimum de commande s’applique ; ses conditions sont précisées lors de l’étude de la demande.",
  "sections": [
    {
      "title": "Transmettez votre besoin",
      "paragraphs": [
        "Produits, quantités et conditionnements recherchés. Plusieurs produits peuvent être regroupés."
      ]
    },
    {
      "title": "Recevez une proposition",
      "paragraphs": [
        "Après consultation des fournisseurs, nous confirmons produits, disponibilités, prix et conditions."
      ]
    },
    {
      "title": "Confirmez votre commande",
      "paragraphs": [
        "Selon les modalités convenues, le paiement est intégral ou un acompte est demandé."
      ]
    },
    {
      "title": "Organisez l’enlèvement",
      "paragraphs": [
        "Nous convenons du lieu et des modalités. Vous organisez et payez le transport."
      ]
    }
  ],
  "primary": [
    "Demander un devis",
    "/grocery/devis"
  ],
  "secondary": [
    "Conditions de commande",
    "/grocery/conditions-commande"
  ]
}}/>;}
