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
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await ctx.newPage();await page.goto(origin+'/home/grocery-shop');await page.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.scope));await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
 assert.equal(await page.evaluate(()=>document.querySelector('link[rel=manifest]')?.getAttribute('href')),'/manifest.webmanifest');
 for(const route of ['/cart','/login','/staff/finance','/order-offer?request=00000000-0000-4000-8000-000000000001']){
  const response=await page.goto(origin+route);assert.ok(response);assert.match(response.headers()['cache-control']??'',/no-store/);
  assert.equal(await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)),true);
 }
 assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
 await ctx.setOffline(true);
 for(const route of ['/staff/finance','/staff/operations','/cart','/order-offer?request=00000000-0000-4000-8000-000000000001']){
  const response=await page.goto(origin+route);assert.equal(response?.status(),503);assert.match(response.headers()['cache-control']??'',/no-store/);
  await page.getByRole('heading',{name:'Vous êtes hors connexion',exact:true}).waitFor();
  assert.equal(await page.getByText('Rapprochement financier',{exact:true}).count(),0);
  assert.equal(await page.getByText('Suivi de mes règlements',{exact:true}).count(),0);
 }
 assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
 await ctx.setOffline(false);await page.getByRole('link',{name:'Revenir à l’accueil'}).click();await page.waitForURL('**/home/grocery-shop');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
 // Test real network interruption on a normal controlled page.
 await ctx.setOffline(true);
 const failed=await page.evaluate(async()=>Promise.all([fetch('/api/staff/finance'),fetch('/api/order-confirmations',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})].map(async p=>{try{return (await p).status;}catch{return 'network_error';}})));
 assert.deepEqual(failed,['network_error','network_error']);
 assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
 await ctx.setOffline(false);
 await ctx.close();
 const perf=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const measured=await perf.newPage();const cdp=await perf.newCDPSession(measured);
 await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'});
 await measured.addInitScript(()=>{window.__massassiPerf={lcp:null,cls:0,shifts:[]};try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__massassiPerf.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput){window.__massassiPerf.cls+=e.value;window.__massassiPerf.shifts.push({at_ms:Math.round(e.startTime),value:e.value,sources:(e.sources??[]).map(s=>({tag:s.node?.nodeName??null,id:s.node instanceof Element?s.node.id:null,classes:s.node instanceof Element?String(s.node.getAttribute('class')??'').slice(0,160):null,from:{x:s.previousRect.x,y:s.previousRect.y,w:s.previousRect.width,h:s.previousRect.height},to:{x:s.currentRect.x,y:s.currentRect.y,w:s.currentRect.width,h:s.currentRect.height}}))});}}).observe({type:'layout-shift',buffered:true});}catch{}});
 const navigation=await measured.goto(origin+'/grocery/shop',{waitUntil:'load',timeout:60000});assert.equal(navigation?.status(),200);
 await measured.waitForTimeout(1000);
 const metrics=await measured.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {ttfb_ms:Math.round(n.responseStart),dom_ms:Math.round(n.domContentLoadedEventEnd),load_ms:Math.round(n.loadEventEnd),lcp_observed_ms:window.__massassiPerf.lcp===null?null:Math.round(window.__massassiPerf.lcp),layout_shift_sum:window.__massassiPerf.cls,transfer_bytes:n.transferSize+performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0),resources:performance.getEntriesByType('resource').length,largest_shifts:window.__massassiPerf.shifts.sort((a,b)=>b.value-a.value).slice(0,5)};});
 console.log('DEV10 MOBILE PERF OBSERVATION '+JSON.stringify(metrics));
 assert.ok(await measured.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
 await perf.close();
 console.log('DEV10 PWA PASS — manifest, worker, network-only, neutral offline fallback, no CacheStorage, mobile recovery');
}finally{if(browser)await browser.close();app.kill();}
