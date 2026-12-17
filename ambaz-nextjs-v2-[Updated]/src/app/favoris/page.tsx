import type { Metadata } from 'next';
import { MassassiFavoritesPage } from '@/features/shop/components/MassassiFavoritesPage';

export const metadata: Metadata = { title: 'Favoris', robots: { index: false, follow: false } };
export default function FavoritesPage() { return <MassassiFavoritesPage />; }
