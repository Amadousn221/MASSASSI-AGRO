import Link from 'next/link';
import { Logo } from '../Header/Logo';
import navigation from '@/data/navigation-grocery.json';
const groups = [
  {
    title: 'Navigation',
    links: navigation
      .slice(0, 5)
      .map(({ label, href }) => [label === 'Actus' ? 'Actualités' : label, href]),
  },
  {
    title: 'Nos solutions',
    links: [
      ['Fournisseurs et partenaires', '/grocery/partners'],
      ['Grossistes et distributeurs', '/grocery/professionnels#gros'],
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
      ['Livraison et réception', '/grocery/livraison'],
      ['Questions fréquentes', '/grocery/faq'],
      ['Nous contacter', '/grocery/contact'],
      ['Recrutement', '/grocery/recruitment'],
    ],
  },
];
const legal = [
  ['Mentions légales', 'mentions-legales'],
  ['Confidentialité', 'privacy-policy'],
  ['Conditions générales d’utilisation', 'terms-of-service'],
  ['Politique de livraison', 'livraison'],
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
              Distribution de produits agricoles et organisation des achats groupés pour les
              professionnels à Dakar, au Sénégal.
            </p>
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
