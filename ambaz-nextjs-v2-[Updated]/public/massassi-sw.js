/* Network-only PWA V1. Never cache business data or queue writes. */
const OFFLINE='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>MASSASSI-AGRO — Hors connexion</title><style>body{font:16px system-ui,sans-serif;background:#f3f7f2;color:#18261e;margin:0;padding:32px;display:grid;min-height:80vh;place-items:center}main{max-width:480px}h1{font-size:28px}a{display:inline-block;padding:12px 20px;border-radius:6px;background:#1b8057;color:white;text-decoration:none}</style></head><body><main><p>MASSASSI-AGRO</p><h1>Vous êtes hors connexion</h1><p>Reconnectez-vous pour consulter les prix, disponibilités, commandes et règlements. Aucune commande n’est envoyée automatiquement hors connexion.</p><a href="/home/grocery-shop">Revenir à l’accueil</a></main></body></html>';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||request.mode!=='navigate'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>new Response(OFFLINE,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}})));
});
