import { Portions } from './Portions';
import { Guide } from '../Guide';
export const metadata = {
  title: 'Des achats au rythme de vos services',
  description:
    'Préparez vos besoins par menu et par service, puis ajustez les quantités à la place disponible en cuisine.',
};
export default function Page() {
  return (
    <Guide
      variant="kitchen"
      label="Restaurants et hôtels"
      title="Des achats au rythme de vos services"
      lead="Préparez vos besoins par menu et par service, puis ajustez les quantités à la place disponible en cuisine."
      rows={[
        [
          'Estimer les quantités',
          'Partez du nombre de couverts et du poids utilisé par portion. Déduisez les stocks encore utilisables et distinguez les événements des services courants.',
        ],
        [
          'Préciser les critères de cuisine',
          'Pour chaque produit, notez le calibre, la maturité et le format souhaités. Mentionnez les substitutions que vous pourriez accepter.',
        ],
        [
          'Préparer l’enlèvement',
          'Organisez votre transport et vérifiez vos contraintes de stockage. Le lieu et les modalités de mise à disposition sont convenus avant confirmation.',
        ],
      ]}
      action={['Préparer mes achats', '/grocery/contact']}
    >
      <Portions />
    </Guide>
  );
}
