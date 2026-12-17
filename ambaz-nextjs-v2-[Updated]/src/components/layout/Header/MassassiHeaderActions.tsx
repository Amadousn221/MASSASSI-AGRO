'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Heart, Search, UserRound } from 'lucide-react';
import { useHydrated } from '@/features/home/massassi/useHydrated';
import { useMassassiFavorites } from '@/store/massassiFavorites';
import { QuoteHeaderLink } from './QuoteHeaderLink';

export function MassassiHeaderActions() {
  const pathname = usePathname() ?? '/';
  const english = pathname === '/en' || pathname.startsWith('/en/');
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const count = useMassassiFavorites((s) => s.items.length);
  const ready = useHydrated();
  const shopHref = english ? '/en/products' : '/shop';
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(query.trim() ? `${shopHref}?q=${encodeURIComponent(query.trim())}` : shopHref);
    setSearchOpen(false);
  };
  return <div className="ma-header-actions">
    <button type="button" onClick={() => setSearchOpen((value) => !value)} aria-label={english ? 'Search products' : 'Rechercher des produits'} aria-expanded={searchOpen}><Search size={22} strokeWidth={1.8} /></button>
    <details className="ma-customer-menu ma-hide-mobile"><summary aria-label={english ? 'Customer links' : 'Espace client'}><UserRound size={22} strokeWidth={1.8} /></summary><div><Link href={english ? '/en/order' : '/commande'}>{english ? 'My order' : 'Ma commande'}</Link><Link href={english ? '/en/contact' : '/pages/contact'}>{english ? 'Contact us' : 'Nous contacter'}</Link></div></details>
    <Link className="ma-header-favorite ma-hide-mobile" href={english ? '/en/favorites' : '/favoris'} aria-label={english ? 'Favourites' : 'Favoris'}><Heart size={22} strokeWidth={1.8} />{ready && count > 0 && <span className="ma-header-count">{count}</span>}</Link>
    <QuoteHeaderLink />
    {searchOpen && <form className="ma-header-search" onSubmit={submit} role="search"><label htmlFor="ma-search-field">{english ? 'Search the catalogue' : 'Rechercher dans le catalogue'}</label><div><input id="ma-search-field" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={english ? 'Product name' : 'Nom du produit'} /><button type="submit"><Search size={19} /><span className="sr-only">{english ? 'Search' : 'Rechercher'}</span></button></div></form>}
    <style>{`
      .ma-header-actions { position: relative; display: flex; align-items: center; gap: 7px; }
      .ma-header-actions > button, .ma-header-actions > a, .ma-customer-menu summary { position: relative; display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; background: transparent; color: #1b1b1b; cursor: pointer; text-decoration: none; }
      .ma-header-actions > :is(button,a):hover, .ma-customer-menu summary:hover { color: #2f6b2f; }
      .ma-header-actions .mh-quote-count, .ma-header-count { position: absolute; top: 0; right: 0; display: grid; place-items: center; min-width: 17px; height: 17px; padding: 0 3px; border-radius: 10px; background: #f15b41; color: #fff; font-size: 10px; }
      .ma-customer-menu summary { list-style: none; }
      .ma-customer-menu summary::-webkit-details-marker { display: none; }
      .ma-customer-menu > div { position: absolute; z-index: 250; top: 42px; right: 43px; display: grid; min-width: 160px; padding: 8px; border: 1px solid #e0e5de; background: #fff; box-shadow: 0 12px 25px #0002; }
      .ma-customer-menu > div a { padding: 10px; color: #1b1b1b; text-decoration: none; white-space: nowrap; }
      .ma-customer-menu > div a:hover { background: #eef5ec; }
      .ma-header-search { position: absolute; z-index: 250; top: calc(100% + 16px); right: 0; width: min(350px, calc(100vw - 36px)); padding: 18px; border: 1px solid #e0e5de; background: #fff; box-shadow: 0 12px 25px #0002; }
      .ma-header-search label { display: block; margin-bottom: 10px; font-size: 14px; font-weight: 600; }
      .ma-header-search > div { display: flex; border: 1px solid #c7d1c4; }
      .ma-header-search input { flex: 1; min-width: 0; padding: 10px; border: 0; outline: 0; }
      .ma-header-search button { display: grid; place-items: center; width: 44px; border: 0; background: #2f6b2f; color: #fff; cursor: pointer; }
      @media(max-width: 700px) { .ma-header-actions .ma-hide-mobile { display: none; } }
    `}</style>
  </div>;
}
