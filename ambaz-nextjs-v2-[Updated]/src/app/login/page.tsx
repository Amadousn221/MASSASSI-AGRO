import { LoginPageContent } from '@/features/auth/components/LoginPageContent';
import { getLocalAuthConfig } from '@/lib/auth/local-config';

export const metadata = { title: 'Connexion professionnelle' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ espace?: string }> }) {
  const { espace } = await searchParams;
  return <LoginPageContent key={espace === 'personnel' ? 'staff' : 'customer'} enabled={Boolean(getLocalAuthConfig())} staff={espace === 'personnel'} operationsEnabled={process.env.MASSASSI_PROCUREMENT_ENABLED === '1'} financeEnabled={process.env.MASSASSI_FINANCE_ENABLED==='1'} />;
}
