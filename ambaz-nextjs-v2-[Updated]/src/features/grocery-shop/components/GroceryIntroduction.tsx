import { EditorialDiagram } from './EditorialDiagram';
import Link from 'next/link';
import { FieldIcon } from './FieldIcon';

export function GroceryPresentation() {
  return (
    <section className="field-wrap home-presentation">
      <div>
        <p className="field-label">MASSASSI-AGRO</p>
        <h2>Un interlocuteur pour vos achats en gros</h2>
        <Link className="field-btn" href="/grocery/about">Découvrir MASSASSI-AGRO <FieldIcon name="arrow" /></Link>
      </div>
      <div className="home-copy">
        <p>S’approvisionner en fruits et légumes demande du temps : il faut identifier les produits disponibles, comparer les offres et réunir les quantités nécessaires à son activité.</p>
        <p>MASSASSI-AGRO simplifie cette démarche pour les professionnels. Grâce à notre connaissance du marché et à nos contacts auprès de fournisseurs grossistes, nous recherchons les produits correspondant à votre demande et vous transmettons une proposition commerciale.</p>
        <p>Vous échangez avec un interlocuteur pour votre commande, depuis l’expression de vos besoins jusqu’à la mise à disposition des marchandises.</p>
      </div>
    </section>
  );
}
export function GroceryIntroduction() {
  return (
    <section className="massassi-intro field-wrap field-split">
      <div className="home-copy">
        <p className="field-label">Notre rôle</p>
        <h2>Du fournisseur à votre commande</h2>
        <p>MASSASSI-AGRO fait le lien entre les fournisseurs grossistes et les professionnels qui souhaitent acheter des fruits et légumes en volume.</p>
        <p>Notre connaissance du terrain et de ses acteurs nous permet de rechercher les produits demandés auprès de nos fournisseurs. Après confirmation des conditions et de votre commande, nous nous approvisionnons pour vous.</p>
        <p>Vous gardez un interlocuteur pour connaître les produits proposés, les quantités, le prix et les conditions de mise à disposition. Vous organisez ensuite l’enlèvement et le transport des marchandises.</p>
        <ul className="field-benefits">
          <li><strong>Votre besoin :</strong> vous nous indiquez les produits et les quantités recherchés.</li>
          <li><strong>Notre proposition :</strong> nous vérifions les disponibilités et vous communiquons notre prix.</li>
          <li><strong>Votre commande :</strong> après accord, nous nous approvisionnons auprès de nos fournisseurs.</li>
          <li><strong>Votre enlèvement :</strong> vous organisez le transport depuis le lieu convenu.</li>
        </ul>
        <Link className="field-btn" href="/grocery/about">Qui sommes-nous ? <FieldIcon name="arrow" /></Link>
      </div>
      <EditorialDiagram kind="role"><figure className="supply-chain home-chain" aria-label="Fournisseurs grossistes, MASSASSI-AGRO, acheteurs professionnels">
        {([
          ['farm', 'Fournisseurs grossistes', 'Produits et disponibilités'],
          ['basket', 'MASSASSI-AGRO', 'Proposition et approvisionnement'],
          ['shop', 'Acheteurs professionnels', 'Commande confirmée'],
        ] as const).map(([icon, name, detail]) => (
          <div key={name}><FieldIcon name={icon}/><strong>{name}</strong><span>{detail}</span></div>
        ))}
        <figcaption>Enlèvement organisé par le client</figcaption>
      </figure></EditorialDiagram>
    </section>
  );
}
