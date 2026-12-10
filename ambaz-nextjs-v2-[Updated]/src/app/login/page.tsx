import { LoginPageContent } from '@/features/auth/components/LoginPageContent';
import { getLocalAuthConfig } from '@/lib/auth/local-config';

export const metadata = { title: 'Connexion professionnelle' };
export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return <LoginPageContent enabled={Boolean(getLocalAuthConfig())} />;
}
