import { Guide } from '../Guide';
export const metadata = {
  title: 'Enlèvement et transport',
  description: 'Le client organise et prend en charge l’enlèvement et le transport des marchandises.',
};
export default function Page() {
  return (
    <Guide
      label="Conditions de mise à disposition"
      title="Enlèvement et transport"
      lead="L’enlèvement et le transport des marchandises sont organisés et payés par le client. Le lieu et les modalités de mise à disposition sont précisés avant confirmation de la commande."
      rows={[
        ['Avant la commande', 'Les produits, les quantités, le prix et les modalités de mise à disposition sont précisés dans la proposition commerciale.'],
        ['Organiser votre enlèvement', 'Après confirmation, vous organisez et prenez en charge le transport depuis le lieu convenu. MASSASSI-AGRO ne propose pas de livraison.'],
        ['À l’enlèvement', 'Comparez les références et quantités au récapitulatif convenu. Les modalités de signalement des anomalies sont précisées avant engagement.'],
      ]}
      action={['Questions fréquentes', '/grocery/faq']}
    />
  );
}
