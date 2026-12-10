import { ImageResponse } from 'next/og';
export async function GET(_request:Request,{params}:{params:Promise<{size:string}>}){
 const {size}=await params;
 if(!['180','192','512'].includes(size))return new Response('Page indisponible',{status:404});
 const n=Number(size);
 return new ImageResponse(<div style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',height:'100%',background:'#1B8057',color:'#ffffff',fontSize:n*0.32,fontWeight:700,letterSpacing:-n*0.025}}>MA</div>,{width:n,height:n,headers:{'Cache-Control':'public, max-age=3600'}});
}
