import Link from 'next/link';
import { Logo } from '../Header/Logo';
const groups = [
  {
    title: 'Navigation',
    links: [['Accueil','/'],['Nos produits','/grocery/shop'],['L’entreprise','/grocery/about'],['Nos services','/grocery/professionnels'],['Contact','/grocery/contact']],
  },
  {
    title: 'Nos solutions',
    links: [
      ['Grossistes revendeurs', '/grocery/professionnels#gros'],
      ['Commerçants et détaillants', '/grocery/professionnels#commerce'],
      ['Restaurants et hôtels', '/grocery/restauration'],
      ['Approvisionnement professionnel', '/grocery/professionnels'],
    ],
  },
  {
    title: 'Informations utiles',
    links: [
      ['Mon compte', '/login'],
      ['Comment commander ?', '/home/grocery-shop#commande'],
      ['Enlèvement et transport', '/grocery/livraison'],
      ['Questions fréquentes', '/grocery/faq'],
      ['Nous contacter', '/grocery/contact'],
      ['Recrutement', '/grocery/recruitment'],
    ],
  },
];
const legal = [
  ['Mentions légales', 'mentions-legales'],
  ['Politique de confidentialité', 'privacy-policy'],
  ['Conditions de commande', 'terms-of-service'],
  ['Enlèvement et transport', 'livraison'],
  ['Cookies', 'cookies'],
];
export function FieldFooter() {
  return (
    <footer className="field-footer">
      <div className="field-wrap">
        <div className="field-columns">
          <div>
            <Logo src={null} href="/home/grocery-shop" alt="MASSASSI-AGRO" />
            <p>
              Fruits et légumes en gros pour les professionnels du Sénégal.
            </p>
            <p>Enlèvement et transport organisés par le client.</p>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2>{title}</h2>
              {links.map(([label, href]) => (
                <Link key={href} prefetch={false} href={href}>
                  {label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="field-legal">
          <span>© {new Date().getFullYear()} MASSASSI-AGRO</span>
          {legal.map(([name, path]) => (
            <Link prefetch={false} key={path} href={'/grocery/' + path}>
              {name}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
