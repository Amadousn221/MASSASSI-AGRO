import { Guide } from '../Guide';
export const metadata={"title":"Conditions de commande","description":"Document de préparation : les modalités commerciales définitives restent à valider avant ouverture."};
export default function Page(){return <Guide {...{
  "label": "Informations pratiques",
  "title": "Conditions de commande",
  "lead": "Document de préparation : les modalités commerciales définitives restent à valider avant ouverture.",
  "rows": [
    [
      "Objet de la proposition",
      "Produits, quantités, conditionnements, prix et disponibilités sont confirmés avant accord. La durée de validité du devis reste à définir."
    ],
    [
      "Minimum de commande",
      "Un minimum s’applique. Son seuil est précisé lors de l’étude de la demande."
    ],
    [
      "Confirmation et paiement",
      "Paiement intégral ou acompte selon accord. Montant, échéance du solde et moyens de paiement restent à définir."
    ],
    [
      "Mise à disposition et transport",
      "Lieu et modalités convenus avant confirmation. Le client organise et paie l’enlèvement et le transport."
    ],
    [
      "Contrôle et réclamations",
      "Les procédures de contrôle, réclamation, annulation et remboursement restent à définir."
    ]
  ],
  "action": [
    "Préparer ma demande",
    "/grocery/devis"
  ],
  "legal": true
}}/>;}
