'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, X } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { Wordmark } from './QuoteHeaderLink';
import { siteContact } from '@/data/siteContact';
import { LanguageSwitcher } from './LanguageSwitcher';
import navigation from '@/data/navigation.json';

export function MassassiMobileNav() {
  const open = useUIStore((state) => state.mobileMenuOpen);
  const close = useUIStore((state) => state.closeMobileMenu);
  const [expanded, setExpanded] = useState<string | null>(null);
  const socials = ([['Facebook', siteContact.facebook], ['Instagram', siteContact.instagram], ['TikTok', siteContact.tiktok]] as [string, string][]).filter(([, u]) => u);
  useEffect(() => {
    if (!open) { setExpanded(null); return; }
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); };
  }, [open, close]);
  return <>
    <div className={`ma-mobile-overlay${open ? ' is-open' : ''}`} onClick={close} aria-hidden="true" />
    <aside className={`ma-mobile-nav${open ? ' is-open' : ''}`} aria-label="Menu mobile" aria-hidden={!open}>
      <div className="ma-mobile-nav-head"><div onClick={close}><Wordmark /></div><button type="button" onClick={close} aria-label="Fermer le menu"><X size={23} /></button></div>
      <nav aria-label="Navigation mobile">{navigation.map((item) => item.children ? <div key={item.id} className={`ma-mobile-nav-group${expanded === item.id ? ' is-expanded' : ''}`}><div className="ma-mobile-nav-row"><Link href={item.href} onClick={close}>{item.label}</Link><button type="button" aria-expanded={expanded === item.id} aria-label={`Afficher les sous-menus de ${item.label}`} onClick={() => setExpanded(expanded === item.id ? null : item.id)}><ChevronDown size={18} /></button></div>{expanded === item.id && <div className="ma-mobile-nav-sub">{item.children.map((child) => <Link href={child.href} key={child.id} onClick={close}>{child.label}</Link>)}</div>}</div> : <div key={item.id} className="ma-mobile-nav-group"><Link href={item.href} onClick={close}>{item.label}</Link></div>)}</nav>
      <div className="ma-mobile-nav-utility"><Link href="/favoris" onClick={close}>Favoris</Link><Link href="/cart" onClick={close}>Ma commande</Link>{socials.length > 0 && <div className="ma-mobile-nav-social"><span>Suivez-nous</span><div>{socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}</div></div>}<div className="ma-mobile-nav-language"><span>Langue</span><LanguageSwitcher onSelect={close} /></div></div>
    </aside>
    <style>{`
      .ma-mobile-overlay { position: fixed; inset: 0; z-index: 998; background: #0007; opacity: 0; pointer-events: none; transition: opacity .25s; }
      .ma-mobile-overlay.is-open { opacity: 1; pointer-events: auto; }
      .ma-mobile-nav { position: fixed; inset: 0 auto 0 0; z-index: 999; width: min(370px, 90vw); overflow-y: auto; background: #fff; box-shadow: 8px 0 28px #0002; transform: translateX(-105%); visibility: hidden; transition: transform .3s, visibility .3s; }
      .ma-mobile-nav.is-open { transform: translateX(0); visibility: visible; }
      .ma-mobile-nav-head { display: flex; align-items: center; justify-content: space-between; padding: 22px 20px; border-bottom: 1px solid #e0e6dd; font-size: 20px; }
      .ma-mobile-nav-head button { border: 0; background: none; cursor: pointer; }
      .ma-mobile-nav-group { border-bottom: 1px solid #e0e6dd; }
      .ma-mobile-nav-group > a { display: block; padding: 15px 20px; font-weight: 600; }
      .ma-mobile-nav-row { display: flex; align-items: center; justify-content: space-between; }
      .ma-mobile-nav-row > a { flex: 1; display: block; padding: 15px 20px; font-weight: 600; }
      .ma-mobile-nav-row > button { border: 0; background: none; cursor: pointer; padding: 15px 20px; display: grid; place-items: center; }
      .ma-mobile-nav-row > button svg { transition: transform .2s; }
      .is-expanded .ma-mobile-nav-row > button svg { transform: rotate(180deg); }
      .ma-mobile-nav-sub { display: grid; padding: 0 20px 10px 35px; }
      .ma-mobile-nav-sub a { padding: 8px 0; color: #4f5c50; font-size: 14px; }
      .ma-mobile-nav-social { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid #e0e6dd; }
      .ma-mobile-nav-social > span { font-weight: 600; }
      .ma-mobile-nav-social > div { display: flex; gap: 14px; font-size: 14px; }
      .ma-mobile-nav a { color: #1b1b1b; text-decoration: none; }
      .ma-mobile-nav a:hover { color: #2f6b2f; }
      .ma-mobile-nav-utility { display: grid; gap: 0; padding: 10px 20px 36px; }
      .ma-mobile-nav-utility > a { padding: 13px 0; border-bottom: 1px solid #e0e6dd; }
      .ma-mobile-nav-language { position: relative; display: flex; align-items: center; justify-content: space-between; padding: 16px 0; }
      .ma-mobile-nav-language > span { font-weight: 600; }
      .ma-mobile-nav-language .mtb-language-menu { right: 0; left: auto; }
      .ma-mobile-nav a:focus-visible, .ma-mobile-nav button:focus-visible { outline: 2px solid #2f6b2f; outline-offset: 3px; }
      @media(min-width: 1024px) { .ma-mobile-overlay, .ma-mobile-nav { display: none; } }
    `}</style>
  </>;
}
