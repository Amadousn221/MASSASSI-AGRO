import type { Metadata } from 'next';
import Link from 'next/link';
import '@/features/home/massassi/home.css';
import { FaqSection } from '@/features/home/components/FaqSection';

export const metadata: Metadata = {
  title: 'Questions fréquentes sur la vente en gros',
  description: 'Réponses sur les prix affichés, les minimums de commande, la validation et la remise des produits agricoles en gros.',
  alternates: { canonical: '/pages/faq', languages: { 'fr-SN': '/pages/faq', en: '/en/faq' } },
};

export default function FAQPage() {
  return (
    <>
      <div className="container-main" style={{ paddingTop: 40 }}><Link href="/" style={{ color: '#2f6b2f', fontWeight: 600 }}>← Accueil</Link></div>
      <FaqSection eyebrow="Questions fréquentes" title="Vos questions sur la commande" desc="Prix, conditionnements, validation et remise des produits." white />
    </>
  );
}
