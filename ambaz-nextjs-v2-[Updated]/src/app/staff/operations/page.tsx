import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { OperationsPageContent } from '@/features/operations/OperationsPageContent';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Espace opérations', robots: { index: false, follow: false } };

export default function OperationsPage() {
  return <OperationsPageContent enabled={process.env.MASSASSI_PROCUREMENT_ENABLED === '1' && Boolean(getLocalAuthConfig())} logisticsEnabled={process.env.MASSASSI_LOGISTICS_ENABLED==='1'} />;
}
