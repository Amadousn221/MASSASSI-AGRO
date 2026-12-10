import { getLocalAuthConfig } from '@/lib/auth/local-config';
import { OrderOfferContent } from '@/features/orders/OrderOfferContent';

export const dynamic='force-dynamic';
export const metadata={title:'Offre commerciale',robots:{index:false,follow:false}};

export default async function OrderOfferPage({searchParams}:{searchParams:Promise<{request?:string;espace?:string}>}){
  const params=await searchParams;
  const id=typeof params.request==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(params.request)?params.request:'';
  return <OrderOfferContent key={id+String(params.espace)} id={id} staff={params.espace==='personnel'} enabled={process.env.MASSASSI_CONFIRMATIONS_ENABLED==='1'&&Boolean(getLocalAuthConfig())}/>;
}
