'use client';
import { useEffect,useState } from 'react';
import { Button } from '@/components/ui/Button';
interface InstallEvent extends Event{prompt():Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>}
export function PwaRegistration(){
 const [install,setInstall]=useState<InstallEvent|null>(null),[installed,setInstalled]=useState(false),[offline,setOffline]=useState(false),[ios,setIos]=useState(false),[showHelp,setShowHelp]=useState(false);
 useEffect(()=>{
  if(!window.isSecureContext||!('serviceWorker'in navigator))return;
  function update(){setOffline(!navigator.onLine);}
  function offered(e:Event){e.preventDefault();setInstall(e as InstallEvent);}
  function done(){setInstalled(true);setInstall(null);setShowHelp(false);}
  setInstalled(window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true);
  setIos(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  update();
  window.addEventListener('beforeinstallprompt',offered);window.addEventListener('appinstalled',done);window.addEventListener('online',update);window.addEventListener('offline',update);
  void navigator.serviceWorker.register('/massassi-sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});
  return()=>{window.removeEventListener('beforeinstallprompt',offered);window.removeEventListener('appinstalled',done);window.removeEventListener('online',update);window.removeEventListener('offline',update);};
 },[]);
 async function prompt(){const event=install;if(!event)return;setInstall(null);try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted')setInstalled(true);}catch{}}
 return <div className="container-main py-[1rem]">
  {offline&&<p role="status" className="mb-[1rem]">Connexion indisponible. Les données affichées peuvent être anciennes. Reconnectez-vous et actualisez avant toute opération.</p>}
  {!installed&&install&&<Button type="button" variant="outline" onClick={()=>void prompt()}>Installer MASSASSI-AGRO</Button>}
  {!installed&&!install&&ios&&<><Button type="button" variant="outline" onClick={()=>setShowHelp(v=>!v)}>Installer sur iPhone ou iPad</Button>{showHelp&&<p className="mt-[1rem]">Dans Safari, ouvrez Partager puis Ajouter à l’écran d’accueil. Confirmez avec Ajouter.</p>}</>}
 </div>;
}
