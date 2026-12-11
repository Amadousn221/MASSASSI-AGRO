import { Draft } from '../contact/Draft';
import Link from 'next/link';
export const metadata={title:'Demander un devis',description:'Préparez votre demande de devis professionnel.'};
export default async function Page({searchParams}:{searchParams:Promise<{produit?:string}>}){
 const {produit}=await searchParams;
 return <article className="field guide"><header><div className="field-wrap"><p className="field-label">Demander un devis</p><h1>Parlons de votre prochain approvisionnement</h1><p>Indiquez vos produits et quantités souhaités. Le canal d’envoi n’est pas encore ouvert : vous pouvez préparer et copier votre brouillon, sans transmission.</p></div></header><div className="field-wrap field-split draft"><div><h2>Préparer les informations utiles</h2><p>Réunissez vos produits, quantités et conditionnements, vos coordonnées professionnelles et la date souhaitée. Aucun prix ni stock n’est garanti avant confirmation.</p><p>L’enlèvement et le transport sont organisés et payés par le client.</p><Link className="field-link" href="/grocery/conditions-commande">Conditions de commande</Link></div><Draft key={produit} supplier={false} product={typeof produit==='string'?produit.slice(0,150):''}/></div></article>;
}
