'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { TopBar } from './TopBar';
import { Wordmark } from './QuoteHeaderLink';
import { MassassiHeaderActions } from './MassassiHeaderActions';
import { LanguageSwitcher } from './LanguageSwitcher';

const links = [
  ['Home', '/en'], ['About', '/en/about'], ['Products', '/en/products'],
  ['Services', '/en/services'], ['Suppliers', '/en/suppliers'],
  ['News', '/en/news'], ['FAQ', '/en/faq'], ['Contact', '/en/contact'],
] as const;

export function EnglishHeader() {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.documentElement.lang = 'en'; return () => { document.documentElement.lang = 'fr'; }; }, []);
  return (
    <>
      <TopBar locale="en" />
      <header className="en-hdr">
        <div className="container-main en-hdr-inner">
          <button className="en-hdr-menu" type="button" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
          <Wordmark href="/en" />
          <nav className="en-hdr-nav" aria-label="Main navigation">{links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
          <MassassiHeaderActions />
        </div>
        {open && <nav className="en-hdr-mobile" aria-label="Mobile navigation">{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}<div className="en-hdr-language"><span>Language</span><LanguageSwitcher onSelect={() => setOpen(false)} /></div></nav>}
      </header>
      <style>{`
        .en-hdr { position: sticky; top: 0; z-index: 200; background: #fff; border-bottom: 1px solid #e3e9e1; }
        .en-hdr-inner { display: flex; align-items: center; justify-content: space-between; gap: 22px; min-height: 72px; }
        .en-hdr-nav { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: clamp(12px, 2vw, 28px); }
        .en-hdr-nav a, .en-hdr-mobile a { color: #1b1b1b; text-decoration: none; font-size: 15px; font-weight: 500; }
        .en-hdr-nav a:hover, .en-hdr-mobile a:hover { color: #2f6b2f; }
        .en-hdr-menu { display: none; border: 0; background: none; color: #1b1b1b; cursor: pointer; }
        .en-hdr-mobile { display: none; }
        .en-hdr-language { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 18px; border-top: 1px solid #e3e9e1; }
        .en-hdr .mh-wordmark { flex: none; }
        .en-hdr .mh-logo-image { display: block; width: 170px; height: 42px; object-fit: contain; }
        .en-hdr .mh-quote-cart { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; color: #1b1b1b; text-decoration: none; }
        .en-hdr .mh-quote-count { position: absolute; top: 1px; right: 0; min-width: 18px; height: 18px; border-radius: 10px; background: #f15b41; color: #fff; font-size: 10px; font-weight: 700; line-height: 18px; text-align: center; }
        @media (max-width: 1100px) {
          .en-hdr-menu { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; }
          .en-hdr-nav { display: none; }
          .en-hdr-mobile { display: grid; padding: 12px 24px 24px; border-top: 1px solid #e3e9e1; background: #fff; }
          .en-hdr-mobile a { padding: 10px 0; }
        }
        @media (max-width: 420px) { .en-hdr-inner { gap: 7px; } .en-hdr .mh-logo-image { width: 125px; height: 32px; } }
      `}</style>
    </>
  );
}
