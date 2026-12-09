import Link from "next/link";
import type { ReactNode } from "react";
import { StoreHeader } from "@/components/layout/store-header";
import { SelectionProvider } from "@/features/demo/selection";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <SelectionProvider>
      <div className="site">
        <a className="skip-link" href="#main-content">
          Aller au contenu
        </a>
        <StoreHeader />
        <div className="preview-note">Prototype · Aucune commande réelle</div>
        <main id="main-content" className="store-main">
          {children}
        </main>
        <footer className="store-footer">
          <span>MASSASSI-AGRO · Sénégal</span>
          <Link href="/admin">Aperçu du back-office</Link>
        </footer>
      </div>
    </SelectionProvider>
  );
}
