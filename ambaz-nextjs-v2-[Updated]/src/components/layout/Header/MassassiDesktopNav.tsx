'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import navigationData from '@/data/navigation.json';

type NavItem = (typeof navigationData)[number];

export function MassassiDesktopNav() {
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => { if (closeTimer.current) clearTimeout(closeTimer.current); };
  const scheduleClose = () => { cancelClose(); closeTimer.current = setTimeout(() => setOpenId(null), 170); };

  useEffect(() => {
    setOpenId(null);
  }, [pathname]);

  useEffect(() => {
    const onOutside = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenId(null);
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, []);

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  return (
    <nav className="massassi-nav" aria-label="Navigation principale" ref={navRef} onKeyDown={e => { if (e.key === 'Escape') setOpenId(null); }}>
      {navigationData.map((item: NavItem) => {
        const hasChildren = 'children' in item && Array.isArray(item.children) && item.children.length > 0;
        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href + '/')) || (hasChildren && item.children!.some(child => pathname === child.href));
        const isOpen = openId === item.id;
        return (
          <div className="massassi-nav-item" key={item.id} onMouseEnter={() => { cancelClose(); if (hasChildren) setOpenId(item.id); }} onMouseLeave={scheduleClose} onFocus={() => { if (hasChildren) { cancelClose(); setOpenId(item.id); } }}>
            <div className="massassi-nav-trigger">
              <Link className={isActive ? 'massassi-nav-link is-active' : 'massassi-nav-link'} href={item.href} aria-current={pathname === item.href ? 'page' : undefined}>{item.label}</Link>
              {hasChildren && <button type="button" className="massassi-nav-toggle" aria-label={`Afficher les rubriques de ${item.label}`} aria-expanded={isOpen} aria-controls={`massassi-menu-${item.id}`} onClick={() => { cancelClose(); setOpenId(isOpen ? null : item.id); }}><ChevronDown size={14} strokeWidth={1.8} className={isOpen ? 'rotated' : ''}/></button>}
            </div>
            {hasChildren && <div id={`massassi-menu-${item.id}`} className={isOpen ? 'massassi-nav-dropdown is-open' : 'massassi-nav-dropdown'} aria-hidden={!isOpen}>
              {item.children!.map(child => <Link key={child.id} tabIndex={isOpen ? 0 : -1} className={pathname === child.href ? 'massassi-nav-child is-active' : 'massassi-nav-child'} href={child.href} aria-current={pathname === child.href ? 'page' : undefined}><span>{child.label}</span><ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true"/></Link>)}
            </div>}
          </div>
        );
      })}
      <style jsx global>{`
        .massassi-nav{display:flex;align-items:center;justify-content:center;gap:clamp(13px,1.55vw,23px);height:100%;white-space:nowrap}
        .massassi-nav-item{position:relative;height:100%;display:flex;align-items:center}
        .massassi-nav-trigger{display:flex;align-items:center;gap:2px;height:100%;position:relative}
        .massassi-nav-link{display:inline-flex;align-items:center;height:100%;color:#26392c;text-decoration:none;font-size:13px;font-weight:550;letter-spacing:-.005em;transition:color .18s ease}
        .massassi-nav-link:hover,.massassi-nav-link.is-active,.massassi-nav-item:has(.massassi-nav-dropdown.is-open) .massassi-nav-link{color:#276d3b}
        .massassi-nav-trigger:after{content:'';position:absolute;bottom:16px;left:0;width:0;height:2px;background:#286e40;transition:width .2s ease;pointer-events:none}
        .massassi-nav-item:hover .massassi-nav-trigger:after,.massassi-nav-item:has(.is-active) .massassi-nav-trigger:after{width:100%}
        .massassi-nav-toggle{display:grid;place-items:center;width:22px;height:30px;padding:0;border:0;background:transparent;color:#526b58;cursor:pointer}
        .massassi-nav-toggle svg{transition:transform .2s ease}.massassi-nav-toggle svg.rotated{transform:rotate(180deg)}
        .massassi-nav-dropdown{position:absolute;left:-14px;top:calc(100% - 5px);width:max-content;min-width:210px;max-width:285px;padding:7px;background:#fff;border:1px solid #e1e8e0;box-shadow:0 14px 32px rgba(22,55,34,.10);border-radius:4px;z-index:310;opacity:0;visibility:hidden;transform:translateY(6px);transition:opacity .16s ease,transform .16s ease,visibility .16s}
        .massassi-nav-dropdown.is-open{opacity:1;visibility:visible;transform:translateY(0)}
        .massassi-nav-child{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:39px;padding:9px 11px;border-radius:3px;color:#35493b;text-decoration:none;font-size:13px;font-weight:450;transition:background .16s,color .16s}
        .massassi-nav-child svg{opacity:0;transition:opacity .16s,transform .16s}
        .massassi-nav-child:hover,.massassi-nav-child:focus-visible,.massassi-nav-child.is-active{background:#f1f6f0;color:#246338}
        .massassi-nav-child:hover svg,.massassi-nav-child:focus-visible svg{opacity:1;transform:translate(1px,-1px)}
        .massassi-nav-link:focus-visible,.massassi-nav-toggle:focus-visible,.massassi-nav-child:focus-visible{outline:2px solid #286e40;outline-offset:3px}
        @media(prefers-reduced-motion:reduce){.massassi-nav *{transition:none!important}}
      `}</style>
    </nav>
  );
}
