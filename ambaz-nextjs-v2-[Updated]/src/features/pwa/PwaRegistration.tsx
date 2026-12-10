'use client';
import { useEffect,useState,useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/Button';
interface InstallEvent extends Event{prompt():Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>}
// Browser-owned state: stable primitive snapshot, neutral SSR snapshot.
function browserSnapshot(){
 const installed=window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true;
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 return (installed?1:0)|(ios?2:0)|(!navigator.onLine?4:0);
}
function subscribe(notify:()=>void){
 const media=window.matchMedia('(display-mode: standalone)');
 media.addEventListener('change',notify);
 window.addEventListener('online',notify);window.addEventListener('offline',notify);
 return()=>{media.removeEventListener('change',notify);window.removeEventListener('online',notify);window.removeEventListener('offline',notify);};
}
const serverSnapshot=()=>0;
export function PwaRegistration(){
 const [install,setInstall]=useState<InstallEvent|null>(null),[installedEvent,setInstalled]=useState(false),[showHelp,setShowHelp]=useState(false);
 const snapshot=useSyncExternalStore(subscribe,browserSnapshot,serverSnapshot);
 const installed=installedEvent||Boolean(snapshot&1),ios=Boolean(snapshot&2),offline=Boolean(snapshot&4);
 useEffect(()=>{
  if(!window.isSecureContext||!('serviceWorker'in navigator))return;
  function offered(e:Event){e.preventDefault();setInstall(e as InstallEvent);}
  function done(){setInstalled(true);setInstall(null);setShowHelp(false);}
  window.addEventListener('beforeinstallprompt',offered);window.addEventListener('appinstalled',done);
  void navigator.serviceWorker.register('/massassi-sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});
  return()=>{window.removeEventListener('beforeinstallprompt',offered);window.removeEventListener('appinstalled',done);};
 },[]);
 async function prompt(){const event=install;if(!event)return;setInstall(null);try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted')setInstalled(true);}catch{}}
 if(!offline&&(installed||(!install&&!ios)))return null;
 return <div className="container-main py-[1rem]">
  {offline&&<p role="status" className="mb-[1rem]">Connexion indisponible. Les données affichées peuvent être anciennes. Reconnectez-vous et actualisez avant toute opération.</p>}
  {!installed&&install&&<Button type="button" variant="outline" onClick={()=>void prompt()}>Installer MASSASSI-AGRO</Button>}
  {!installed&&!install&&ios&&<><Button type="button" variant="outline" onClick={()=>setShowHelp(v=>!v)}>Installer sur iPhone ou iPad</Button>{showHelp&&<p className="mt-[1rem]">Dans Safari, ouvrez Partager puis Ajouter à l’écran d’accueil. Confirmez avec Ajouter.</p>}</>}
 </div>;
}
