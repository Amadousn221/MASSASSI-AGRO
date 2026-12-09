"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { selectionCount } from "@/features/demo/catalog";
import { useSelection } from "@/features/demo/selection";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/commandes", label: "Commandes" },
  { href: "/compte", label: "Compte" },
];

export function StoreHeader() {
  const pathname = usePathname();
  const { selection } = useSelection();

  return (
    <header className="store-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="MASSASSI-AGRO, accueil">
          <span className="brand-mark" aria-hidden="true">
            M
          </span>
          <span>
            MASSASSI<span className="brand-accent">AGRO</span>
          </span>
        </Link>
        <nav className="primary-nav" aria-label="Navigation principale">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          className="basket-link"
          href="/panier"
          aria-label="Voir la sélection"
        >
          Panier <span aria-live="polite">{selectionCount(selection)}</span>
        </Link>
      </div>
    </header>
  );
}
