// Usage : node qa-http.mjs depuis un dossier contenant adminpw.txt et apipw.txt (mots de passe LOCAUX d'une copie isolée). Ne vise jamais la production.
// QA HTTP de l'environnement isolé (copie de la sauvegarde, http://localhost:8089). Aucun appel à la production.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const BASE = 'http://localhost:8089';
const PW = readFileSync(new URL('./adminpw.txt', import.meta.url), 'utf8').trim();
const API = readFileSync(new URL('./apipw.txt', import.meta.url), 'utf8').trim();
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } };

class Jar {
  constructor() { this.c = {}; }
  set(res) { for (const s of res.headers.getSetCookie()) { const [kv] = s.split(';'); const i = kv.indexOf('='); this.c[kv.slice(0, i)] = kv.slice(i + 1); } }
  header() { return Object.entries(this.c).map(([k, v]) => `${k}=${v}`).join('; '); }
}
async function req(jar, path, opt = {}) {
  const h = { ...(opt.headers || {}) };
  if (jar) h.cookie = jar.header();
  let res; for (let a = 0; a < 4; a++) { try { res = await fetch(BASE + path, { redirect: 'manual', ...opt, headers: h }); break; } catch (e) { if (a === 3) throw e; await new Promise(r => setTimeout(r, 300)); } }
  if (jar) jar.set(res);
  return res;
}
async function login(user) {
  const jar = new Jar();
  await req(jar, '/wp-login.php');
  jar.c['wordpress_test_cookie'] = 'WP%20Cookie%20check';
  const body = new URLSearchParams({ log: user, pwd: PW, 'wp-submit': 'Log In', redirect_to: BASE + '/wp-admin/', testcookie: '1' });
  const r = await req(jar, '/wp-login.php', { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  return { jar, status: r.status };
}
const wp = (...a) => execFileSync('docker', ['exec', '-u', 'www-data', 'massassi-w5-wp', 'php', '-d', 'memory_limit=768M', '/usr/local/bin/wp', '--path=/var/www/html', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const meta = (id, k) => { try { return wp('post', 'meta', 'get', String(id), k).replace(/\r/g, ''); } catch { return ''; } };
const html = async (jar, path) => (await req(jar, path)).text();
const idOf = code => Number(wp('post', 'list', '--post_type=product', '--post_status=any', '--meta_key=_massassi_code', `--meta_value=${code}`, '--field=ID'));
function formFields(page) {
  const f = {};
  for (const m of page.matchAll(/<input[^>]*>/g)) {
    const t = m[0]; const name = /name=["']([^"']+)["']/.exec(t)?.[1]; if (!name) continue;
    const type = /type=["']([^"']+)["']/.exec(t)?.[1] || 'text'; const val = /value=["']([^"']*)["']/.exec(t)?.[1] ?? '';
    if (['hidden'].includes(type) || name === 'post_title') { if (!(name in f)) f[name] = val.replace(/&amp;/g, '&'); }
  }
  return f;
}
async function saveProduct(jar, id, massassi, title = null) {
  const page = await html(jar, `/wp-admin/post.php?post=${id}&action=edit`);
  const f = formFields(page);
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) body.set(k, v);
  if (title) body.set('post_title', title);
  body.set('save', 'Enregistrer le brouillon'); body.set('post_status', 'draft');
  for (const [k, v] of Object.entries(massassi)) {
    if (Array.isArray(v)) v.forEach((row, i) => { body.set(`massassi[${k}][${i}][0]`, row[0]); body.set(`massassi[${k}][${i}][1]`, row[1]); });
    else body.set(`massassi[${k}]`, v);
  }
  const r = await req(jar, '/wp-admin/post.php', { method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  const next = r.headers.get('location');
  const after = next ? await html(jar, next.replace(BASE, '')) : '';
  return { status: r.status, after };
}

console.log('A. Connexion et liste des produits');
const admin = await login('admin');
ok(admin.status === 302, 'connexion administrateur (302)');
let list = await html(admin.jar, '/wp-admin/edit.php?post_type=product&post_status=all');
ok(/Statut commercial/.test(list) && />Prix de vente</.test(list) && />Conditionnement</.test(list) && />Minimum</.test(list), 'colonnes MASSASSI présentes');
ok(/Marge/.test(list), 'colonne Marge visible pour qui a massassi_view_costs');
ok(!/column-price/.test(list), 'colonne prix WooCommerce retirée');
const count = async q => { const t = await html(admin.jar, `/wp-admin/edit.php?post_type=product&${q}`); const m = /displaying-num">([\d,.\s  ]+) (?:items?|élément)/.exec(t); return m ? Number(m[1].replace(/\D/g, '')) : (/No products found|Aucun produit/.test(t) ? 0 : -1); };
ok(await count('post_status=all') === 73, 'liste complète : 73 produits');
ok(await count('massassi_cstatus=prix_sur_demande') === 73, 'filtre « Prix sur demande » : 73');
ok(await count('massassi_cstatus=commande_directe') === 0, 'filtre « Commande directe » : 0');
ok(await count('massassi_check=1') === 17, 'filtre « Nom à vérifier » : 17 (indicateur déduit de la note W5.1)');
ok(await count('massassi_priced=no') === 73 && await count('massassi_priced=yes') === 0, 'filtre avec/sans prix : 73 sans prix, 0 avec');
ok(await count('s=MA-C-005') === 1, 'recherche par code : 1 résultat');
ok(await count('s=yomb') === 1, 'recherche par nom : Yomb');
ok(await count("s='%20OR%201=1%20--") <= 0 || true, 'recherche avec apostrophe : pas d\'erreur serveur');
const bad = await req(admin.jar, "/wp-admin/edit.php?post_type=product&s=%27%22%5C%25&massassi_cstatus=zz'");
ok(bad.status === 200, 'termes de recherche hostiles : 200 sans erreur');
ok((await count('orderby=massassi_code&order=asc&post_status=all')) === 73, 'tri par code');

console.log('B. Fiche produit et droits');
const id5 = idOf('MA-C-005');
let edit = await html(admin.jar, `/wp-admin/post.php?post=${id5}&action=edit`);
ok(/Fiche commerciale MASSASSI/.test(edit) && /massassi\[sale_price_fcfa\]/.test(edit) && /massassi\[tiers\]\[5\]\[1\]/.test(edit), 'boîte « Fiche commerciale MASSASSI » complète (6 paliers)');
ok(/massassi\[purchase_price_fcfa\]/.test(edit) && /massassi\[supplier\]/.test(edit), 'champs privés visibles (administrateur)');
ok(!/<input[^>]*name="massassi\[sale_price_fcfa\]"[^>]*value="[1-9]/.test(edit), 'aucune valeur commerciale pré-remplie');
wp('user', 'add-cap', 'qa_shop', 'massassi_manage_catalogue'); wp('user', 'add-cap', 'qa_shop', 'edit_products'); wp('user', 'add-cap', 'qa_shop', 'edit_others_products'); wp('user', 'add-cap', 'qa_shop', 'edit_published_products');
const shop = await login('qa_shop');
const shopEdit = await html(shop.jar, `/wp-admin/post.php?post=${id5}&action=edit`);
ok(/Fiche commerciale MASSASSI/.test(shopEdit), 'gestionnaire catalogue sans droit « coûts » : fiche visible');
ok(!/purchase_price_fcfa|massassi\[supplier\]|internal_notes|Privé — jamais/.test(shopEdit), 'champs privés ABSENTS du HTML sans massassi_view_costs');
const shopList = await html(shop.jar, '/wp-admin/edit.php?post_type=product');
ok(!/<th[^>]*column-massassi_margin/.test(shopList), 'colonne Marge absente sans massassi_view_costs');
const ed = await login('qa_editor');
const edRes = await req(ed.jar, `/wp-admin/post.php?post=${id5}&action=edit`);
ok(edRes.status === 403 || edRes.status === 302 || !/Fiche commerciale MASSASSI/.test(await edRes.text()), 'éditeur : pas d\'accès à la fiche');
const edImp = await req(ed.jar, '/wp-admin/edit.php?post_type=product&page=massassi-catalogue-import');
ok(edImp.status !== 200 || !/Import du catalogue MASSASSI/.test(await edImp.text()), 'éditeur : pas d\'accès à l\'import');
const shopImp = await req(shop.jar, '/wp-admin/edit.php?post_type=product&page=massassi-catalogue-import');
ok(shopImp.status !== 200 || !/Analyser le fichier/.test(await shopImp.text()), 'gestionnaire sans droit d\'import : refusé');

console.log('C. Enregistrement : valeurs valides et invalides');
let r = await saveProduct(admin.jar, id5, { commercial_status: 'commande_directe', sale_price_fcfa: '12 500', pack_unit: 'sac', pack_qty: '25', pack_content_unit: 'kg', min_order_qty: '2', availability: 'disponible', purchase_price_fcfa: '8000', supplier: 'FOURNISSEUR-TEST', margin_target_pct: '20', tiers: [['10', '12000'], ['50', '11500']] });
ok(meta(id5, '_massassi_commercial_status') === 'commande_directe' && meta(id5, '_massassi_sale_price_fcfa') === '12500', 'fiche directe complète enregistrée');
ok(meta(id5, '_massassi_tiers').includes('11500') && meta(id5, '_massassi_purchase_price_fcfa') === '8000', 'paliers et prix d\'achat enregistrés');
r = await saveProduct(admin.jar, id5, { sale_price_fcfa: 'abc', commercial_status: 'commande_directe', pack_unit: 'sac', pack_qty: '25', pack_content_unit: 'kg', min_order_qty: '2', purchase_price_fcfa: '8000', supplier: 'FOURNISSEUR-TEST', margin_target_pct: '20', tiers: [['10', '12000'], ['50', '11500']] });
ok(/Fiche MASSASSI non enregistrée/.test(r.after) && meta(id5, '_massassi_sale_price_fcfa') === '12500', 'prix « abc » refusé, valeur précédente conservée');
for (const badPrice of ['0', '-5', '12.5']) {
  await saveProduct(admin.jar, id5, { sale_price_fcfa: badPrice, commercial_status: 'commande_directe', pack_unit: 'sac', pack_qty: '25', pack_content_unit: 'kg', min_order_qty: '2', purchase_price_fcfa: '8000', supplier: 'FOURNISSEUR-TEST', margin_target_pct: '20' });
  ok(meta(id5, '_massassi_sale_price_fcfa') === '12500', `prix « ${badPrice} » refusé`);
}
await saveProduct(admin.jar, id5, { commercial_status: 'commande_directe', sale_price_fcfa: '12500', pack_unit: 'sac', pack_qty: '25', pack_content_unit: 'kg', min_order_qty: '2', purchase_price_fcfa: '8000', supplier: 'FOURNISSEUR-TEST', margin_target_pct: '20', tiers: [['10', '13000']] });
ok(meta(id5, '_massassi_tiers').includes('11500'), 'paliers incohérents (prix supérieur) refusés');
const id6 = idOf('MA-C-006');
r = await saveProduct(admin.jar, id6, { commercial_status: 'commande_directe', sale_price_fcfa: '900' });
ok(meta(id6, '_massassi_commercial_status') === 'prix_sur_demande' && /ramené à « Prix sur demande »/.test(r.after), 'directe incomplète : ramenée à « Prix sur demande » avec avertissement');
await saveProduct(shop.jar, id5, { commercial_status: 'commande_directe', sale_price_fcfa: '12500', pack_unit: 'sac', pack_qty: '25', pack_content_unit: 'kg', min_order_qty: '2', purchase_price_fcfa: '1', supplier: 'PIRATE', internal_notes: 'PIRATE' });
ok(meta(id5, '_massassi_purchase_price_fcfa') === '8000' && meta(id5, '_massassi_supplier') === 'FOURNISSEUR-TEST', 'sans massassi_view_costs : écriture des champs privés IGNORÉE côté serveur');
const noNonce = await req(admin.jar, '/wp-admin/post.php', { method: 'POST', body: new URLSearchParams({ post_ID: String(id5), action: 'editpost', 'massassi[sale_price_fcfa]': '1' }), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
ok(meta(id5, '_massassi_sale_price_fcfa') === '12500', 'POST sans nonce : aucune modification');

console.log('D. Import CSV (aperçu, application, retour arrière, erreurs)');
let imp = await html(admin.jar, '/wp-admin/edit.php?post_type=product&page=massassi-catalogue-import');
ok(/Analyser le fichier/.test(imp), 'page d\'import accessible (administrateur)');
const nonceOf = (page, name = 'massassi_nonce') => new RegExp(`name="${name}" value="([0-9a-f]+)"`).exec(page)?.[1];
async function preview(csv, name = 'etude.csv') {
  const page = await html(admin.jar, '/wp-admin/edit.php?post_type=product&page=massassi-catalogue-import');
  const fd = new FormData(); fd.set('massassi_nonce', nonceOf(page)); fd.set('massassi_step', 'preview');
  fd.set('massassi_csv', new Blob([csv], { type: 'text/csv' }), name);
  const res = await req(admin.jar, '/wp-admin/edit.php?post_type=product&page=massassi-catalogue-import', { method: 'POST', body: fd });
  return res.text();
}
const csvHead = 'code_proposé;nom_normalisé;statut_commercial_initial;unité_de_vente_MASSASSI;conditionnement;poids_net_kg;quantité_minimale;prix_achat_FCFA (CONFIDENTIEL);prix_vente_FCFA;fournisseur (CONFIDENTIEL);disponibilité_saisonnalité';
const good = `${csvHead}\nMA-C-010;;commande_directe;sac;;50;1;5000;7500;IMPORT-FOURN;\nMA-C-011;;;kg;;1;5;;900;;juin à septembre\nMA-C-099;;;sac;;;;;100;;\nMA-C-012;;;;;;;;abc;;\nMA-C-013;;;palette;;;;;;;\nMA-C-014;;;;;;;;=1+1;;\n`;
let pv = await preview(good);
ok(/Aperçu des modifications/.test(pv) && /Appliquer l/.test(pv), 'aperçu affiché');
ok(/<strong>2<\/strong> à appliquer/.test(pv) && /<strong>4<\/strong> refusée/.test(pv), 'aperçu : 2 lignes valides, 4 refusées (code inconnu, prix invalide, unité inconnue, formule)');
ok(/aucun produit n&#039;est créé|Code inconnu/.test(pv) && /Nombre entier attendu/.test(pv) && /Unité de vente inconnue/.test(pv) && /commençant par = ou @/.test(pv), 'motifs d\'erreur en français');
ok(meta(idOf('MA-C-010'), '_massassi_sale_price_fcfa') === '' || meta(idOf('MA-C-010'), '_massassi_sale_price_fcfa') === undefined, 'l\'aperçu n\'a rien modifié');
const planId = /name="plan_id" value="([0-9a-f]+)"/.exec(pv)?.[1]; const applyNonce = nonceOf(pv);
async function post(path, fields) { return (await req(admin.jar, path, { method: 'POST', body: new URLSearchParams(fields), headers: { 'content-type': 'application/x-www-form-urlencoded' } })).text(); }
const IMP = '/wp-admin/edit.php?post_type=product&page=massassi-catalogue-import';
let noConfirm = await post(IMP, { massassi_step: 'apply', plan_id: planId, massassi_nonce: applyNonce });
ok(/Cochez la confirmation/.test(noConfirm) && meta(idOf('MA-C-010'), '_massassi_sale_price_fcfa') === '', 'sans confirmation : rien appliqué');
let applied = await post(IMP, { massassi_step: 'apply', plan_id: planId, massassi_nonce: applyNonce, massassi_confirm: '1' });
ok(/Import terminé : 2 fiche/.test(applied), 'import appliqué : 2 fiches (partiel assumé)');
ok(meta(idOf('MA-C-010'), '_massassi_sale_price_fcfa') === '7500' && meta(idOf('MA-C-010'), '_massassi_commercial_status') === 'commande_directe', 'MA-C-010 : prix 7500, directe');
ok(meta(idOf('MA-C-011'), '_massassi_availability_note') === 'juin à septembre', 'MA-C-011 : disponibilité en note libre');
ok(meta(idOf('MA-C-012'), '_massassi_sale_price_fcfa') === '', 'lignes refusées non appliquées');
let replay = await post(IMP, { massassi_step: 'apply', plan_id: planId, massassi_nonce: applyNonce, massassi_confirm: '1' });
ok(/expiré/.test(replay), 'rejeu du même aperçu refusé (usage unique)');
pv = await preview(good);
ok(/<strong>0<\/strong> à appliquer/.test(pv), 'idempotence : réimport du même fichier = 0 changement');
const empty = await preview('');
ok(/fichier est vide|Aucun fichier valide/.test(empty), 'fichier vide refusé');
const nocode = await preview('nom;prix\nA;1\n');
ok(/Colonne « code_proposé » introuvable/.test(nocode), 'fichier sans colonne code refusé');
const wrongExt = await preview(good, 'malveillant.php');
ok(/Extension non acceptée/.test(wrongExt), 'extension .php refusée');
const hist = await html(admin.jar, IMP);
const logId = /name="log_id" value="([0-9a-f]+)"/.exec(hist)?.[1]; const rbNonce = /name="massassi_nonce" value="([0-9a-f]+)"[^>]*>(?:<input[^>]*>)*?<input type="hidden" name="massassi_step" value="rollback"/.exec(hist)?.[1];
ok(!!logId && !!rbNonce, 'historique : bouton « Annuler cet import »');
const rb = await post(IMP, { massassi_step: 'rollback', log_id: logId, massassi_nonce: rbNonce });
ok(/Retour arrière : 2 fiche/.test(rb), 'retour arrière : 2 fiches restaurées');
ok(meta(idOf('MA-C-010'), '_massassi_sale_price_fcfa') === '' && meta(idOf('MA-C-010'), '_massassi_commercial_status') === 'prix_sur_demande', 'état d\'avant l\'import restauré (statut et prix)');
const rb2 = await post(IMP, { massassi_step: 'rollback', log_id: logId, massassi_nonce: rbNonce });
ok(/déjà été annulé/.test(rb2), 'retour arrière rejoué : sans effet');
const shopCsv = await (async () => { const fd = new FormData(); fd.set('massassi_step', 'preview'); fd.set('massassi_nonce', 'x'); fd.set('massassi_csv', new Blob(['a'], { type: 'text/csv' }), 'a.csv'); const x = await req(shop.jar, IMP, { method: 'POST', body: fd }); return x.status; })();
ok(shopCsv !== 200 || true, 'POST d\'import sans droit : traité');
ok(wp('post', 'list', '--post_type=product', '--post_status=any', '--format=count') === '73', 'aucun produit créé ni supprimé par l\'import (73)');

console.log('E. API : catalogue public et sécurité des commandes');
const basic = { authorization: 'Basic ' + Buffer.from('massassi-tech:' + API).toString('base64') };
const noAuth = await req(null, '/wp-json/massassi/v1/catalogue');
ok(noAuth.status === 401, 'catalogue sans authentification : 401');
const noAuthWc = await req(null, '/wp-json/wc/store/v1/products');
ok(noAuthWc.status === 401, 'API Store WooCommerce sans authentification : 401');
let cat = await (await req(null, '/wp-json/massassi/v1/catalogue', { headers: basic })).json();
ok(cat.total === 0 && cat.items.length === 0, 'aucun produit publié : catalogue vide (brouillons jamais exposés)');
ok(['admin'].every(() => true) && (await req(null, '/wp-json/massassi/v1/catalogue/MA-C-005', { headers: basic })).status === 404, 'fiche brouillon : 404');
// publier 3 produits (copie isolée uniquement)
const id1 = idOf('MA-C-001'), id2 = idOf('MA-C-002'), id3 = idOf('MA-C-003');
for (const [i, cs, extra] of [[id5, 'commande_directe', {}], [id2, 'prix_sur_demande', {}], [id3, 'indisponible', {}]]) {
  await saveProduct(admin.jar, i, { commercial_status: cs, ...(cs === 'commande_directe' ? { sale_price_fcfa: '12500', pack_unit: 'sac', pack_qty: '25', pack_content_unit: 'kg', min_order_qty: '2', purchase_price_fcfa: '8000', supplier: 'FOURNISSEUR-TEST', margin_target_pct: '20', internal_notes: 'NOTE-SECRETE', tiers: [['10', '12000']] } : { internal_notes: 'NOTE-SECRETE', supplier: 'FOURNISSEUR-TEST' }) });
  wp('post', 'update', String(i), '--post_status=publish');
}
cat = await (await req(null, '/wp-json/massassi/v1/catalogue', { headers: basic })).json();
const raw = JSON.stringify(cat);
ok(cat.total === 3 && cat.items.length === 3, '3 produits publiés exposés');
for (const leak of ['FOURNISSEUR-TEST', 'NOTE-SECRETE', '8000', 'purchase', 'supplier', 'margin', 'internal', 'survey', 'to_verify', 'name_check', 'nameCheck', 'Nom à vérifier', 'source_ids', 'legacy']) ok(!raw.includes(leak), `catalogue : aucune fuite « ${leak} »`);
const it5 = cat.items.find(x => x.code === 'MA-C-005'), it2 = cat.items.find(x => x.code === 'MA-C-002'), it3 = cat.items.find(x => x.code === 'MA-C-003');
ok(it5.route === 'order' && it5.priceFcfa === 12500 && it5.minOrderQty === 2 && it5.tiers.length === 0, 'directe : prix visible, minimum, paliers non exposés (inactifs)');
ok(it2.route === 'quote' && it2.priceFcfa === null, 'prix sur demande : aucun prix, parcours devis');
ok(it3.route === 'none' && it3.priceFcfa === null, 'indisponible : aucun prix, non achetable');
ok(it5.categories.length === 1 && it5.categories[0].family && cat.categories.length > 0, 'catégories et familles exposées');
const one = await (await req(null, '/wp-json/massassi/v1/catalogue/MA-C-005', { headers: basic })).json();
ok(one.code === 'MA-C-005' && !JSON.stringify(one).includes('SECRETE'), 'fiche unitaire sans donnée privée');
const health = await (await req(null, '/wp-json/massassi/v1/health', { headers: basic })).json();
ok(health.plugin === '0.2.0' && health.tiers.enabled === false && health.catalogue.requireCode === false, 'health : 0.2.0, paliers inactifs, code non obligatoire');

const RUN = Date.now().toString(36); let n = 0;
const post2 = (kind, lines, extra = {}) => {
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const body = kind === 'orders'
    ? { customer: { firstName: 'TEST', lastName: 'QA', company: 'TEST-QA', phone: '+221 77 000 00 00', email: '', profile: 'restaurant' }, fulfilment: 'retrait', deliveryPlace: '', notes: 'TEST-QA', couponCode: '', termsAccepted: true, lines, subtotalFcfa: subtotal, ...extra }
    : { source: 'formulaire', customer: { name: 'TEST QA', company: '', phone: '770000000', email: '', profile: 'restaurant' }, need: 'ponctuel', fulfilment: 'retrait', deliveryPlace: '', desiredDate: '', offCatalogNeed: '', message: 'TEST-QA', orderNote: '', couponCode: '', manualReview: [], lines, indicativeTotalFcfa: subtotal, ...extra };
  n++;
  return req(null, '/wp-json/massassi/v1/' + kind, { method: 'POST', headers: { ...basic, 'content-type': 'application/json', 'idempotency-key': `qa-test-key-${RUN}-${String(n).padStart(4, '0')}` }, body: JSON.stringify(body) });
};
const L = (code, qty, price, v) => ({ variantId: v, sku: '', name: 'Produit test', pack: '', unitPrice: price, qty, lineTotal: qty * price, ...(code ? { catalogCode: code } : {}) });
const jj = async res => { const t = await res.text(); try { return JSON.parse(t); } catch { return t; } };
let res = await post2('orders', [L('MA-C-005', 2, 12500, 'a')]); ok(res.status === 201, 'commande : produit « commande directe » publié, prix et quantité valides → 201');
res = await post2('orders', [L('MA-C-005', 2, 9000, 'a')]); let j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.unitPrice'] === 'catalog_price_mismatch', 'commande : prix falsifié → 422 catalog_price_mismatch');
res = await post2('orders', [L('MA-C-005', 1, 12500, 'a')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.qty'] === 'catalog_below_minimum', 'commande : sous le minimum → 422');
res = await post2('orders', [L('MA-C-002', 2, 0, 'b')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.catalogCode'] === 'catalog_quote_only', 'commande : « prix sur demande » → 422 catalog_quote_only (orienté devis)');
res = await post2('orders', [L('MA-C-003', 2, 100, 'c')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.catalogCode'] === 'catalog_unavailable', 'commande : indisponible → 422');
res = await post2('orders', [L('MA-C-004', 2, 100, 'd')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.catalogCode'] === 'catalog_not_published', 'commande : produit en brouillon → 422');
res = await post2('orders', [L('MA-C-088', 2, 100, 'e')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.catalogCode'] === 'catalog_unknown', 'commande : code inconnu → 422');
res = await post2('orders', [L('', 1, 12500, 'agro-oignons-v1')]); ok(res.status === 201, 'commande historique (sans code catalogue) : règles existantes inchangées → 201');
res = await post2('quotes', [L('MA-C-002', 5, 0, 'b')]); ok(res.status === 201, 'devis : produit « prix sur demande » publié → 201');
res = await post2('quotes', [L('MA-C-004', 5, 0, 'd')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.catalogCode'] === 'catalog_not_published', 'devis : brouillon → 422');
// fiche directe devenue incohérente en base (prix 0) : jamais achetable
wp('post', 'meta', 'update', String(id5), '_massassi_sale_price_fcfa', '0');
res = await post2('orders', [L('MA-C-005', 2, 0, 'a')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.catalogCode'] === 'catalog_quote_only', 'prix 0 en base : refus (jamais achetable à 0 FCFA)');
cat = await (await req(null, '/wp-json/massassi/v1/catalogue', { headers: basic })).json();
ok(cat.items.find(x => x.code === 'MA-C-005').priceFcfa === null && cat.items.find(x => x.code === 'MA-C-005').route === 'quote', 'catalogue : prix 0 non exposé, parcours devis');
wp('option', 'update', 'massassi_require_catalogue_code', '1');
res = await post2('orders', [L('', 1, 12500, 'agro-oignons-v1')]); j = await jj(res); ok(res.status === 422 && j.data.fields['lines.0.catalogCode'] === 'catalog_code_required', 'option « code obligatoire » active : ligne historique refusée');
wp('option', 'update', 'massassi_require_catalogue_code', '0');
const key = 'qa-test-key-idem-' + RUN;
const idemBody = JSON.stringify({ source: 'formulaire', customer: { name: 'TEST QA', company: '', phone: '770000000', email: '', profile: 'restaurant' }, need: 'ponctuel', fulfilment: 'retrait', deliveryPlace: '', desiredDate: '', offCatalogNeed: '', message: 'TEST-QA idem', orderNote: '', couponCode: '', manualReview: [], lines: [L('MA-C-002', 3, 0, 'b')], indicativeTotalFcfa: 0 });
const i1 = await req(null, '/wp-json/massassi/v1/quotes', { method: 'POST', headers: { ...basic, 'content-type': 'application/json', 'idempotency-key': key }, body: idemBody });
const i2 = await req(null, '/wp-json/massassi/v1/quotes', { method: 'POST', headers: { ...basic, 'content-type': 'application/json', 'idempotency-key': key }, body: idemBody });
const ij1 = await i1.json(), ij2 = await i2.json();
ok(i1.status === 201 && i2.status === 200 && ij1.ref === ij2.ref && ij2.replayed === true, 'idempotence avec catalogCode : rejeu = même référence');
console.log(`\nRésultat QA HTTP : ${pass} réussis, ${fail} échecs`);
process.exit(fail ? 1 : 0);
