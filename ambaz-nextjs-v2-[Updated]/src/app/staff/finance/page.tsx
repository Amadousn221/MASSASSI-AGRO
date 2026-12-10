import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { FinanceContent } from '@/features/finance/FinanceContent';
export const dynamic='force-dynamic';
export const metadata={title:'Rapprochement financier',robots:{index:false,follow:false}};
export default function FinancePage(){return <FinanceContent enabled={process.env.MASSASSI_FINANCE_ENABLED==='1'&&Boolean(getLocalAuthConfig())} dashboardEnabled={process.env.MASSASSI_DASHBOARD_ENABLED==='1'} exportEnabled={process.env.MASSASSI_FINANCE_EXPORT_ENABLED==='1'}/>;}
