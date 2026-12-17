import type { Metadata } from 'next';
import { Albert_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/lib/providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { CartDrawer } from '@/features/cart/components/CartDrawer';
import { MassassiCartDrawer } from '@/features/cart/components/MassassiCartDrawer';
import { SearchDrawer } from '@/features/search/components/SearchDrawer';
import { QuickViewModal } from '@/features/quickview/components/QuickViewModal';
import { brandName, defaultDescription, siteUrl, socialImage } from '@/lib/massassi/seo';
import { ScrollToTop } from '@/components/shared/ScrollToTop';
import { CompareBar } from '@/components/shared/CompareBar';
import { PageLoader } from '@/components/shared/PageLoader';

const albertSans = Albert_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-albert-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brandName} | Fruits et légumes en gros au Sénégal`,
    template: `%s | ${brandName}`,
  },
  description: defaultDescription,
  applicationName: brandName,
  alternates: { canonical: '/', languages: { 'fr-SN': '/', en: '/en', 'x-default': '/' } },
  openGraph: {
    type: 'website',
    siteName: brandName,
    locale: 'fr_SN',
    title: `${brandName} | Fruits et légumes en gros au Sénégal`,
    description: defaultDescription,
    url: '/',
    images: [{ url: socialImage, alt: 'Fruits et légumes en gros MASSASSI-AGRO' }],
  },
  twitter: { card: 'summary_large_image', images: [socialImage] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" dir="ltr" className={albertSans.variable}>
      <body className="min-h-screen flex flex-col">
        <PageLoader />
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />

          {/* Global overlays */}
          <MobileBottomNav />
          <CartDrawer />
          <MassassiCartDrawer />
          <SearchDrawer />
          <QuickViewModal />
          <CompareBar />
          <ScrollToTop />
        </Providers>
      </body>
    </html>
  );
}
