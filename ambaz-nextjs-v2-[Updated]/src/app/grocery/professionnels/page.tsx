import { Guide } from '../Guide';
export const metadata={"title":"Une commande préparée pour votre activité","description":"Communiquez les produits, quantités et formats recherchés. Le transport est à votre charge."};
export default function Page(){return <Guide {...{
  "label": "Vous êtes professionnel",
  "title": "Une commande préparée pour votre activité",
  "lead": "Communiquez les produits, quantités et formats recherchés. Le transport est à votre charge.",
  "rows": [
    [
      "Grossistes revendeurs",
      "Préparez vos achats en volume et précisez les conditionnements recherchés pour vos clients.",
      "gros"
    ],
    [
      "Détaillants et commerçants",
      "Réunissez plusieurs produits dans une demande pour votre commerce, selon le minimum applicable.",
      "commerce"
    ],
    [
      "Restaurants et hôtels",
      "Transmettez la liste et les quantités nécessaires à votre établissement pour connaître les possibilités disponibles.",
      "restauration"
    ]
  ],
  "action": [
    "Préparer ma demande",
    "/grocery/devis"
  ],
  "variant": "buyers"
}}/>;}
