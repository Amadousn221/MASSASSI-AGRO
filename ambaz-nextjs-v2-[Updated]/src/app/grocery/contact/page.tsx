import { Draft } from './Draft';
import Link from 'next/link';
export const metadata={title:'Contact',description:'Préparez une demande générale ou une offre fournisseur.'};
export default async function Contact({searchParams}:{searchParams:Promise<{produit?:string;profil?:string}>}){
 const {produit,profil}=await searchParams;
 return <article className="field guide"><header><div className="field-wrap"><p className="field-label">Contact professionnel</p><h1>Contactez MASSASSI-AGRO</h1><p>Une question sur nos produits, votre commande ou une offre fournisseur ? Précisez l’objet de votre demande. Aucun canal de transmission n’est encore configuré.</p></div></header><div className="field-wrap field-split draft"><div><h2>Préparer votre message</h2><p>Le formulaire ci-contre permet uniquement de copier un brouillon. Aucune information saisie n’est transmise.</p><p>Les coordonnées et horaires seront indiqués après validation. Le lieu d’enlèvement est précisé selon la commande.</p><Link className="field-btn" href="/grocery/devis">Demander un devis</Link><Link className="field-link" href="/grocery/partners">Présenter une offre fournisseur</Link></div><Draft key={String(profil)+produit} supplier={profil==='fournisseur'} product={typeof produit==='string'?produit.slice(0,150):''}/></div></article>;
}
