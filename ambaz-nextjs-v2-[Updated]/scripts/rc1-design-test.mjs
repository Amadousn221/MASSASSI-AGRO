import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {setTimeout as delay} from 'node:timers/promises';
const root=process.env.MASSASSI_BROWSER_ROOT,output=process.env.MASSASSI_CAPTURE_DIR;
assert.ok(root&&output);
assert.ok(process.env.GITHUB_ACTIONS==='true'||process.env.RC1_LOCAL==='1');
const {chromium}=createRequire(root+'/package.json')('playwright');
const origin=process.env.RC1_LOCAL==='1'?'http://127.0.0.1:3028':'http://127.0.0.1:4335',route='/home/grocery-shop';
await mkdir(output,{recursive:true});
const server=process.env.RC1_LOCAL==='1'?null:spawn(process.execPath,['node_modules/next/dist/bin/next','dev','-H','127.0.0.1','-p','4335'],{stdio:'inherit',env:{...process.env,MASSASSI_CATALOGUE_MODE:'demo',SUPABASE_LOCAL_URL:'',SUPABASE_LOCAL_PUBLISHABLE_KEY:''}});
let browser;
try{
 let ready=false,last='no response';
 for(let i=0;i<60;i++){if(server && server.exitCode!==null)throw Error('dev server exited');try{const r=await fetch(origin+route,{signal:AbortSignal.timeout(60000)});last='HTTP '+r.status;if(r.ok){ready=true;break;}}catch(e){last=e.message+' '+(e.cause?.code??'');}await delay(1000);}
 assert.ok(ready,'preview did not start: '+last);
 const photo=await fetch(origin+'/massassi/heroHomeM.jpg');assert.equal(photo.status,200);assert.match(photo.headers.get('content-type')??'',/image\/jpeg/);
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 for(const width of [360,390,430,768,1024,1280,1440,1920]){
  const ctx=await browser.newContext({viewport:{width,height:width<700?844:900},reducedMotion:'reduce',serviceWorkers:'block'});
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
  const response=await page.goto(origin+route,{waitUntil:'load',timeout:90000});assert.equal(response?.status(),200);assert.match(response.headers()['x-robots-tag']??'',/noindex/);
  await page.locator('header.nutrition-professional-header').waitFor({state:'visible'});
  assert.equal(await page.locator('header.plant-garden-main-header').count(),0);
  if(width>=1000){
   const nav=page.getByRole('navigation',{name:'Navigation principale'});
   await nav.waitFor({state:'visible'});
   assert.deepEqual(await nav.getByRole('link').allTextContents(),['Accueil','Nos produits','Qui sommes-nous ?','Actus','Contact']);
   assert.equal(await nav.getByRole('link').first().evaluate(el=>getComputedStyle(el).fontSize),'16px');
   const navBox=await nav.boundingBox();
   const headerBox=await page.locator('header.nutrition-professional-header').boundingBox();
   assert.ok(navBox && headerBox && Math.abs(navBox.x+navBox.width/2-headerBox.x-headerBox.width/2)<=2,'Desktop navigation must be centered');
   assert.equal(Math.round((await page.locator('header.nutrition-professional-header').boundingBox()).height),76);
  }
  const hero=page.locator('.massassi-hero-v2');await hero.waitFor({state:'visible'});
  assert.match(await hero.innerText(),/Des produits frais/);
  assert.equal(await hero.getByRole('button',{name:'Previous slide',exact:true}).count(),0);assert.equal(await hero.getByRole('button',{name:'Next slide',exact:true}).count(),0);
  const image=hero.locator('img[alt="Commerçante parmi des régimes de bananes"]');
  await image.waitFor({state:'attached'});await page.waitForFunction(()=>{const i=document.querySelector('img[alt="Commerçante parmi des régimes de bananes"]');return i instanceof HTMLImageElement&&i.complete&&i.naturalWidth>0;});
  assert.equal(await hero.locator('a[href="/grocery/shop"]').count(),1);
  const reassurance=page.getByRole('region',{name:'Nos engagements professionnels'});await reassurance.waitFor({state:'visible'});
  assert.equal(await reassurance.locator('.gf-item').count(),4);
  assert.ok(await hero.evaluate(el=>el.nextElementSibling?.classList.contains('gf-section')));
  assert.ok(await reassurance.evaluate(el=>el.nextElementSibling?.classList.contains('massassi-intro')));
  await page.getByRole('heading',{name:'Du fournisseur à votre point de vente'}).waitFor({state:'visible'});
  const featured=page.locator('.gfp-section');
  await featured.getByRole('heading',{name:'Nos produits',exact:true}).waitFor({state:'visible'});
  await featured.locator('.gfp-card').first().waitFor({state:'visible'});
  assert.equal(await page.locator('.gc-section').count(),0);
  await featured.getByRole('button',{name:'Fruits',exact:true}).click();
  await featured.locator('.gfp-card').first().waitFor({state:'visible'});
  assert.equal(await featured.getByRole('button',{name:'Fruits',exact:true}).getAttribute('aria-pressed'),'true');
  assert.equal(await featured.getByRole('link',{name:'Voir le catalogue'}).getAttribute('href'),'/grocery/shop?category=Fresh%20Fruits');
  await featured.getByRole('button',{name:'Tous',exact:true}).click();
  await featured.locator('.gfp-card').first().waitFor({state:'visible'});
  const processSection=page.getByRole('region',{name:'De votre demande à la livraison'});
  await processSection.waitFor({state:'visible'});
  assert.equal(await processSection.locator('.gop-step').count(),4);
  assert.ok(await processSection.evaluate(el=>el.nextElementSibling?.classList.contains('gvp-section') && el.nextElementSibling?.nextElementSibling?.classList.contains('gpc-section') && el.nextElementSibling?.nextElementSibling?.nextElementSibling?.classList.contains('gsf-section')));
  await page.getByRole('button',{name:'Comment fonctionnent les livraisons groupées ?'}).waitFor({state:'visible'});
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2));
  if([390,1280].includes(width))await page.screenshot({path:output+'/rc1-design-'+width+'.png',fullPage:true,animations:'disabled'});
  await page.locator('header').getByRole('button',{name:'Rechercher',exact:true}).click();
  await page.getByPlaceholder('Rechercher un produit…').waitFor({state:'visible'});
  await page.getByRole('button',{name:'Fermer la recherche',exact:true}).click();
  await page.locator('header').getByRole('button',{name:'Ouvrir le panier professionnel',exact:true}).click();
  await page.getByRole('dialog',{name:'Panier professionnel',exact:true}).waitFor({state:'visible'});
  await page.getByRole('button',{name:'Fermer le panier',exact:true}).click();
  if(width<=520){await page.getByRole('navigation',{name:'Navigation mobile'}).getByRole('link',{name:'Mon compte',exact:true}).click();}
  else{await page.locator('header').getByRole('link',{name:'Mon compte',exact:true}).click();}
  await page.waitForURL('**/login');
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log('RC1 DESIGN PASS viewport '+width);
 }
}finally{if(browser)await browser.close();server?.kill();}
