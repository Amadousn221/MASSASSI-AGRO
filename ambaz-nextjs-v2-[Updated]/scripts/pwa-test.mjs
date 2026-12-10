import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const {chromium}=createRequire(resolve(process.env.MASSASSI_BROWSER_ROOT,'package.json'))('playwright');
const origin='http://127.0.0.1:4331';
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','4331'],{stdio:'inherit'});
let browser;
try{
 let ready=false;for(let i=0;i<80;i++){if(app.exitCode!==null)throw Error('app exited');try{if((await fetch(origin+'/manifest.webmanifest')).ok){ready=true;break;}}catch{}await delay(500);}assert.ok(ready);
 browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await ctx.newPage();await page.goto(origin+'/home/grocery-shop');await page.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.scope));await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
 assert.equal(await page.evaluate(()=>document.querySelector('link[rel=manifest]')?.getAttribute('href')),'/manifest.webmanifest');
 for(const route of ['/cart','/login','/staff/finance','/order-offer?request=00000000-0000-4000-8000-000000000001']){
  await page.goto(origin+route);assert.equal(await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)),true);
 }
 assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
 await ctx.setOffline(true);
 await page.goto(origin+'/staff/finance');
 await page.getByRole('heading',{name:'Vous êtes hors connexion',exact:true}).waitFor();
 assert.equal(await page.getByText('Rapprochement financier',{exact:true}).count(),0);
 assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
 await ctx.setOffline(false);await page.getByRole('link',{name:'Revenir à l’accueil'}).click();await page.waitForURL('**/home/grocery-shop');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
 await ctx.close();
 console.log('DEV10 PWA PASS — manifest, worker, network-only, neutral offline fallback, no CacheStorage, mobile recovery');
}finally{if(browser)await browser.close();app.kill();}
