import { Guide } from '../Guide';
export const metadata={"title":"Vous êtes fournisseur grossiste ? Parlons de vos produits.","description":"MASSASSI-AGRO recherche des fournisseurs de fruits et légumes pour répondre aux demandes de ses clients professionnels."};
export default function Page(){return <Guide {...{
  "label": "Fournisseurs",
  "title": "Vous êtes fournisseur grossiste ? Parlons de vos produits.",
  "lead": "MASSASSI-AGRO recherche des fournisseurs de fruits et légumes pour répondre aux demandes de ses clients professionnels.",
  "rows": [
    [
      "Références et conditionnements",
      "Présentez vos références, conditionnements, volumes disponibles et origine."
    ],
    [
      "Modalités commerciales",
      "Précisez vos conditions commerciales et les modalités de mise à disposition."
    ],
    [
      "Étudier une collaboration",
      "Nous étudierons les possibilités de collaboration sans engagement de débouchés. Le canal de contact reste en préparation."
    ]
  ],
  "action": [
    "Présenter mon offre",
    "/grocery/contact?profil=fournisseur"
  ],
  "variant": "supplier"
}}/>;}
