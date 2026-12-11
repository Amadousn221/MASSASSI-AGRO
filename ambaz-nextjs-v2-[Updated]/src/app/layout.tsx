import type { Metadata, Viewport } from 'next';
import { PwaRegistration } from '@/features/pwa/PwaRegistration';
import { Albert_Sans } from 'next/font/google';
import './globals.css';
import './field.css';
import { Providers } from '@/lib/providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { CartDrawer } from '@/features/cart/components/CartDrawer';
import { SearchDrawer } from '@/features/search/components/SearchDrawer';
import { QuickViewModal } from '@/features/quickview/components/QuickViewModal';
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL } from '@/lib/constants';
import { ScrollToTop } from '@/components/shared/ScrollToTop';

const albertSans = Albert_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-albert-sans',
});

export const viewport: Viewport = {themeColor:'#1B8057'};
export const metadata: Metadata = {
  manifest:'/manifest.webmanifest',
  appleWebApp:{capable:true,statusBarStyle:'default',title:'MASSASSI-AGRO'},
  icons:{apple:'/pwa-icon/180'},
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" dir="ltr" className={albertSans.variable}>
      <body className="min-h-screen flex flex-col">
        <Providers>
          <a className="field-skip" href="#contenu">Aller au contenu</a><Header />
          <main id="contenu" tabIndex={-1} className="flex-1">{children}</main>
          <Footer />
          <PwaRegistration />

          {/* Global overlays */}
          <MobileBottomNav />
          <CartDrawer />
          <SearchDrawer />
          <QuickViewModal />
          <ScrollToTop />
        </Providers>
      </body>
    </html>
  );
}
