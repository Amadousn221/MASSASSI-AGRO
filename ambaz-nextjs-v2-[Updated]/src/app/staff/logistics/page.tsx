import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { LogisticsContent } from '@/features/logistics/LogisticsContent';

export const dynamic='force-dynamic';
export const metadata={title:'Planification logistique',robots:{index:false,follow:false}};

export default function LogisticsPage(){
 return <LogisticsContent enabled={process.env.MASSASSI_LOGISTICS_ENABLED==='1'&&Boolean(getLocalAuthConfig())}/>;
}
