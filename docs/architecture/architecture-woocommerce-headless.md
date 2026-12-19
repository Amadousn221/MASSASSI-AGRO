# MASSASSI-AGRO — Audit et architecture WordPress headless + WooCommerce

Version 1.0 · 2026-12-19 · Statut : **PROPOSITION, en attente de validation du Product Owner**
Périmètre : audit et conception uniquement. Aucune migration, aucune installation, aucun déploiement.

Légende des statuts (CLAUDE.md) : **CONFIRMÉ** · **PROPOSITION** · **À VALIDER** · **HORS MVP**.

---

## 1. Synthèse

- Le frontend Next.js (template Ambaz) reste officiel. WordPress + WooCommerce devient la **source de vérité** des produits, prix, stocks, clients, commandes et règles commerciales.
- Un plugin métier **`massassi-b2b`** porte tout ce que WooCommerce ne fait pas nativement : minimums, tarifs dégressifs, validité des prix, devis, coûts d'achat et marges. Aucune valeur commerciale n'est codée en dur, ni dans Next.js ni dans le plugin : tout s'administre dans WordPress.
- Next.js ne parle **jamais** au navigateur de WordPress. Les routes serveur actuelles (`/api/panier`, `/api/commandes`) deviennent de fins relais (« backend for frontend ») vers WordPress. Les clés API, coûts et marges ne quittent jamais le serveur.
- Les commandes sont de vraies commandes WooCommerce au statut **« À confirmer »**, sans passerelle de paiement. Le stockage JSON actuel disparaît.
- Une **règle importante du cadrage** : le minimum de 100 000 FCFA et les tarifs dégressifs que vous évoquez **ne sont écrits nulle part** (voir §3). Le plugin est conçu pour les accueillir dès qu'ils seront validés, sans les supposer.

---

## 2. Audit de l'existant (constats vérifiés dans le dépôt, le 19/12/2026)

### 2.1 Ce qui est opérationnel et à préserver

| Domaine | État | Où |
|---|---|---|
| Catalogue | 19 produits, 26 conditionnements, lus dans `products.json` côté serveur (`getAgroCatalog()`) | `src/lib/massassi/catalog.ts`, `src/data/products.json` |
| Fiche produit | Sélecteur de conditionnement, quantité, ajout au panier | `ProductDetailContent.tsx` (composant `AgroInfo`) |
| Panier | Store Zustand persistant (`massassi-devis`), clé par `variantId` | `src/store/quoteStore.ts` |
| Tiroir panier | `MassassiCartDrawer` : quantités, note, transport, code promo | `src/features/cart/components/` |
| Page panier / checkout | Design du template, retrait ou transport, aucun paiement | `CartPageContent.tsx`, `CheckoutPageContent.tsx` |
| Chiffrage serveur | Prix, libellés et disponibilité repris du catalogue, jamais du navigateur | `cart-pricing.ts`, `/api/panier` |
| Règles | Moteur minimums + paliers, **toutes valeurs vides** | `order-rules.ts` |
| Commande | Validation serveur, référence unique, statut « à confirmer », anti-robot, limiteur | `/api/commandes`, `order-server.ts` |
| Devis libre | Formulaire distinct (e-mail Resend) | `QuoteForm`, `/api/devis` |
| Tests | 9 tests unitaires sur règles et validation | `npm run test:rules` |

### 2.2 Faiblesses à corriger par cette architecture

1. **Aucune persistance durable.** Les commandes s'écrivent dans des fichiers JSON (`ORDERS_DIR`) ou partent par e-mail. Sur Vercel (disque éphémère) aucune commande n'est conservée. **Le projet Vercel n'a aucune variable d'environnement** : en production, `/api/commandes` répond donc 503 et le client voit le repli « ouvrir mon e-mail prérempli ». *Constat vérifié dans la configuration du projet.*
2. **Catalogue figé dans le code.** Modifier un prix exige un commit et un redéploiement. Aucune notion de validité de prix, de stock ni de disponibilité hebdomadaire.
3. **Règles non administrables.** `order-rules.ts` est un fichier de code ; le responsable ne peut pas le modifier.
4. **Aucun client, aucun historique, aucun suivi de statut.**
5. **Duplication** de la logique entre `/api/devis` et `/api/commandes` ; limiteur de débit en mémoire (par instance).
6. **Contradiction publique sur les tarifs dégressifs** : la page d'accueil en ligne affiche « Tarifs dégressifs selon les volumes » (`accueil-officielle/page.tsx:32`), alors que la FAQ dit « sans palier de volume » (`pages/faq/page.tsx`). À arbitrer avant toute mise en service des paliers.
7. **Pas d'idempotence** : un double clic ou un rechargement peut créer deux commandes.
8. **Prix du site = CSV de cadrage + 500 FCFA** sur chaque ligne (ex. oignons 12 000 → 12 500). Origine non documentée.

### 2.3 Environnement WordPress

Aucun WordPress MASSASSI n'existe à ma connaissance. Le connecteur WordPress disponible dans cette session pointe vers un autre projet (`horecafrica.com`, sans WooCommerce) : **je ne l'ai pas utilisé** pour MASSASSI. L'hébergement du futur WordPress est à décider (§12).

---

## 3. Règles commerciales : validé, hypothèse, non trouvé

Recherche effectuée dans : la mémoire du projet, les 14 documents de cadrage, le code, l'historique git (tous les messages de commit) et la sauvegarde `backup-codex-2026-12-18`.

### 3.1 CONFIRMÉ (écrit dans les documents ou le site public)

| Règle | Source |
|---|---|
| Vente en gros aux professionnels, jamais à l'unité ; par conditionnement entier (sac, carton, caisse, bouteille) | `04-CATALOGUE-ET-TARIFS`, FAQ, À propos |
| Un minimum de commande **existe par produit et par conditionnement** ; il est communiqué à la confirmation. **Aucune valeur chiffrée n'est fixée.** | FAQ, Engagements, Nos clients |
| Prix affichés par conditionnement, indicatifs, variables | `04`, FAQ |
| Disponibilités vérifiées avant confirmation ; jamais de stock promis non confirmé | `11` R2, FAQ, `CLAUDE.md` |
| Aucun paiement en ligne ; règlement après confirmation | Votre consigne du 19/12, FAQ |
| Transport à la charge de l'acheteur : retrait par ses soins ou transport organisé par MASSASSI-AGRO ; frais précisés avant l'expédition | FAQ, Commandes et livraisons |
| Prix d'une commande confirmée figés ; changement = accord client ou annulation | `04` |
| Prix expiré non commandable ; tarif daté avec validité | `04`, `07` |
| Devis possible pour gros volumes, avec expiration ; commande directe et devis sont deux parcours | `02`, FAQ |
| Aucune substitution de variante sans accord | `04` |
| Pas de crédit au démarrage | `02` |
| Coût d'achat et marge jamais exposés au client | `08`, `12`, `CLAUDE.md` |

### 3.2 HYPOTHÈSES, NON VALIDÉES (le plugin doit les accueillir, pas les supposer)

| Sujet | Ce que disent les documents | Statut |
|---|---|---|
| **Minimum global de 100 000 FCFA** | **Aucune trace** dans la mémoire, les documents, le code, l'historique git ni la sauvegarde Codex. Je ne peux pas le confirmer. Il peut provenir d'une discussion non consignée. | **À VALIDER** : montant, périmètre (tous clients ou segment), traitement sous le seuil (refus ou bascule en devis), hors/avec transport |
| **Tarifs dégressifs** | « paliers de volume à valider » (`02`) ; « tarifs par paliers » pour les grossistes (`03`, hypothèse de segmentation) ; FAQ publique : « sans palier » ; accueil : « dégressifs » | **À VALIDER** et contradiction publique à lever |
| Valeurs des minimums par produit | « communiqué à la confirmation », aucun chiffre | **À VALIDER** |
| Acompte ou paiement avant achat | « selon conditions validées » (`02`) | **À VALIDER** |
| Frais de transport (barème, zones, point fixe ou porte-à-porte) | « précisés avant l'expédition » | **À VALIDER** (DEC-06) |
| Seuil de tournée, jours de cycle (jeudi à lundi) | « proposé », « flexible » (`05`) | **PROPOSITION** |
| Tarifs par segment (grand acheteur / grossiste / détaillant) | `04` : « segment/palier » | **À VALIDER** |
| Fractionnement (vente en dessous du conditionnement) | « seulement après validation » | **HORS MVP** par défaut |
| Codes promotionnels | Aucun dans les données ; champ présent dans le tiroir | **À VALIDER** (voir §8) |
| Durée de validité d'un devis | « avec expiration », durée non fixée | **À VALIDER** |

> **Conséquence de conception** : minimum global, minimums par conditionnement, paliers, durée de devis et validité de prix sont des **champs d'administration vides par défaut**. Tant qu'un champ est vide, la règle n'est pas appliquée et le site l'annonce honnêtement (« minimum communiqué à la confirmation »).

---

## 4. Architecture cible

### 4.1 Vue d'ensemble

```
                    ┌──────────────────────────── Vercel ─────────────────────────────┐
  Navigateur  ───►  │  Next.js (template Ambaz)                                       │
  (aucune clé)      │   pages : catalogue, fiche, /cart, /checkout, devis             │
                    │   routes serveur (BFF) : /api/panier  /api/commandes            │
                    │                          /api/devis   /api/revalidate           │
                    │   cache : ISR + tags (catalogue) · no-store (panier, checkout)  │
                    └──────────────┬───────────────────────────▲──────────────────────┘
                     HTTPS serveur │ (clés en variables         │ webhook signé HMAC
                     à serveur     │  d'environnement)          │ (produit/prix/stock/règles modifiés)
                    ┌──────────────▼───────────────────────────┴──────────────────────┐
                    │  WordPress + WooCommerce  (sous-domaine cms., non indexé)       │
                    │   WooCommerce natif : produits variables, catégories, stock,    │
                    │     clients, commandes, statuts, e-mails, rapports, HPOS        │
                    │   Plugin massassi-b2b : règles, paliers, validité, devis,       │
                    │     coûts/marges, API privée massassi/v1, webhooks, rôles       │
                    │   Action Scheduler (inclus dans WooCommerce) : expirations      │
                    └─────────────────────────────────────────────────────────────────┘
```

### 4.2 Pile technique

| Couche | Choix | Pourquoi |
|---|---|---|
| Frontend | Next.js 16 (inchangé) | Parcours, design et composants déjà livrés |
| CMS / commerce | WordPress + WooCommerce, stockage des commandes **HPOS** | Décision du PO ; commandes, clients, stock et statuts natifs |
| Règles B2B | Plugin maison `massassi-b2b` | Aucun plugin gratuit ne couvre le besoin complet ; les payants ajoutent coût et dépendance (ADR-002) |
| API catalogue | WooCommerce REST `wc/v3`, **clé en lecture seule** | Natif, documenté, aucune dépendance |
| API métier | Espace de noms privé `massassi/v1` | Une seule implémentation des règles (voir §5) |
| Cache | ISR Next.js + invalidation par tags + webhook | Voir §9 |
| E-mails transactionnels | E-mails WooCommerce natifs + SMTP (WP Mail SMTP gratuit déjà utilisé ailleurs, ou Brevo) | Remplace Resend pour les commandes |
| Planification | Action Scheduler (livré avec WooCommerce) | Pas de dépendance supplémentaire |

**GraphQL (WPGraphQL + WooGraphQL) écarté** : deux extensions de plus à maintenir pour un catalogue de 19 produits. REST suffit.

### 4.3 Pourquoi une seule implémentation des règles dans WordPress

Si Next.js et WordPress implémentent chacun les minimums, ils divergent. Le plugin expose donc :
- `POST massassi/v1/cart/price` : reçoit `[{sku|variation_id, qty}]`, renvoie prix unitaires (paliers appliqués), totaux, problèmes (minimum non atteint, variante indisponible, prix expiré) et **messages prêts à afficher**.
- `POST massassi/v1/orders` : même contrôle, puis crée la commande.
- `GET massassi/v1/rules` : règles **publiques** (minimum global, minimums, paliers) pour l'affichage instantané côté navigateur. Les coûts et marges n'en font jamais partie.

Le moteur actuel `order-rules.ts` devient alors un simple **retour visuel immédiat** (même logique, données lues depuis `/rules`) ; le serveur WordPress fait foi. La structure des réponses actuelle de `/api/panier` est conservée : **le panier, le tiroir et le checkout ne changent pas**.

---

## 5. Modèle de données

### 5.1 Natif WooCommerce (aucun développement)

| Besoin | Fonction native |
|---|---|
| Produit + conditionnements | **Produit variable** : attribut « Conditionnement », une **variation par conditionnement** (SKU `MA-01-1`, prix, image, stock) |
| Catégories | Taxonomie `product_cat` (Fruits, Légumes, Céréales, Miel et huiles) |
| Prix | `regular_price` par variation |
| Disponibilité | Statut de stock par variation (`instock` / `outofstock` / `onbackorder`) ; gestion de quantité **désactivée** tant qu'aucun stock réel n'est connu |
| Clients | Utilisateurs WooCommerce + coordonnées de facturation |
| Commandes, notes, historique | Commandes WooCommerce (HPOS) |
| E-mails | Modèles WooCommerce |
| Rapports | Analytics WooCommerce |

> **Cellule vide ≠ zéro** (règle du projet) : on ne renseigne pas de quantité tant qu'elle n'est pas connue. Le statut de stock porte la disponibilité hebdomadaire.

### 5.2 Ajouts du plugin `massassi-b2b`

Tout est modifiable depuis l'administration WordPress (écran de variation et page **WooCommerce → MASSASSI B2B**).

| Donnée | Niveau | Exposée au frontend ? |
|---|---|---|
| Minimum global de commande (FCFA) | Réglage global | Oui |
| Quantité minimale par conditionnement, pas de quantité | Variation | Oui |
| Paliers dégressifs (quantité à partir de → prix unitaire) | Variation | Oui |
| Validité du prix (du / au) et prix expiré non commandable | Variation ou liste hebdomadaire | Oui |
| Durée de validité d'un devis | Réglage global | Oui |
| Modalités de transport proposées (libellés, aide) | Réglage global | Oui |
| Mentions et messages (minimum « communiqué à la confirmation », etc.) | Réglage global | Oui |
| **Coût d'achat, fournisseur, marge cible** | Variation | **Jamais** |
| Segment client (grand acheteur / grossiste / détaillant) | Client | Non (sert à choisir une grille) |

**Coûts et marges** : stockés **dans une table dédiée**, derrière une capacité WordPress `massassi_view_costs`, jamais dans les métadonnées standards qu'un point d'accès natif pourrait sérialiser. *À vérifier par test : ne pas se reposer sur le préfixe `_` des métadonnées pour les masquer.* Si la version WooCommerce retenue propose une fonction native de **coût des marchandises**, l'évaluer en premier (à vérifier dans la documentation de la version installée).

### 5.3 Commandes et devis : deux parcours distincts

| | Commande directe | Demande de devis |
|---|---|---|
| Quand | Panier valide, prix affichés, volumes courants | Gros volume, besoin spécifique, minimum non atteint (si validé) |
| Objet WooCommerce | Commande, **statut « À confirmer »** | **Commande** avec statuts propres `Devis demandé`, `Devis envoyé`, `Devis expiré` et métadonnée `type = devis` |
| Prix | Figés à l'envoi sur les lignes | Proposés par MASSASSI-AGRO, avec expiration |
| Conversion | Confirmation par l'équipe | Devis accepté → passe en commande « À confirmer » |
| Paiement | Aucun en ligne | Aucun en ligne |

*Option retenue en PROPOSITION* : le devis réutilise l'objet commande (lignes, client, notes, e-mails natifs) au lieu d'un type de contenu sur mesure. Les statuts personnalisés ne comptent pas dans les ventes, ce qui garde les rapports justes. Alternative : un type de contenu dédié (plus de développement). **À arbitrer.**

### 5.4 Cycle de vie d'une commande (statuts)

```
À confirmer ──► Confirmée ──► En préparation ──► Prête / expédiée ──► Terminée
     │             (stock                                               
     │              décrémenté)                                         
     └──► Annulée                               (Remboursée si règlement déjà reçu)
```

- **« À confirmer »** : statut personnalisé, créé à l'envoi. **Ne décrémente pas le stock** et ne promet rien.
- **« Confirmée »** : l'équipe a vérifié disponibilités, minimum et frais de transport, et prévenu le client. Pour réutiliser la logique native de stock, on peut **renommer le statut natif « En attente »** plutôt qu'en créer un ; à trancher à l'implémentation.
- Règlement : enregistré **manuellement** dans WooCommerce après confirmation (note + référence), jamais automatique (consigne `07` : « aucun statut payé auto sans preuve »).
- Chaque ligne conserve **prix, conditionnement et libellé figés** (règle `CLAUDE.md` §5).
- Livraison, preuve de remise, tournées : **hors de cette étape** (DEV-08), prévus par le modèle mais non construits.

---

## 6. Flux de données

### 6.1 Lecture du catalogue
```
WooCommerce (produit modifié)
   └► webhook signé ► Next /api/revalidate ► revalidateTag('catalog')
Navigateur ► page catalogue/fiche (ISR) ► données mises en cache, rafraîchies à la demande
Next (serveur) ► WooCommerce REST (clé lecture seule) ► adaptateur ► types actuels (CatalogProduct, Product)
```
L'**adaptateur** conserve les types TypeScript existants : aucun composant du template n'est modifié.

### 6.2 Panier (toujours frais)
```
Navigateur ► POST /api/panier ► Next (no-store) ► POST massassi/v1/cart/price
         ◄ prix à jour, paliers, problèmes, messages ◄
```
Le prix affiché dans le panier n'est jamais celui du cache du catalogue.

### 6.3 Commande directe
```
Checkout ► POST /api/commandes  (en-tête Idempotency-Key = UUID du formulaire)
  Next : validation de forme, anti-robot, limiteur
     └► POST massassi/v1/orders  (signature HMAC + horodatage)
          WP : revalide prix, disponibilité, minimums, paliers
               crée la commande « À confirmer » (lignes figées)
               dédoublonne par clé d'idempotence
               e-mail interne à l'équipe + accusé au client (si e-mail donné)
     ◄ { ref, total }  ◄
```
Aucun paiement. **Échec WordPress** : la route renvoie 503 et le repli « e-mail prérempli » reste proposé (déjà en place).

### 6.4 Demande de devis
Même flux avec `type = devis` ; lignes facultatives (le besoin libre existe déjà dans `QuoteForm`). Réponse de l'équipe depuis WordPress, avec expiration ; acceptation par lien signé ou par téléphone.

### 6.5 Expiration des prix et devis
Action Scheduler déclenche à l'échéance : prix expiré → variation non commandable → webhook → invalidation du cache. Devis expiré → statut « Devis expiré ».

---

## 7. Sécurité

| Sujet | Mesure |
|---|---|
| Clés API | Uniquement en variables d'environnement Vercel (jamais `NEXT_PUBLIC_`, jamais dans Git). Deux clés distinctes : **lecture catalogue** et **écriture commandes**, à droits minimaux. Rotation documentée. |
| Appel serveur à serveur | HTTPS obligatoire ; signature HMAC + horodatage (fenêtre courte) + clé d'idempotence sur les routes d'écriture ; refus des requêtes rejouées |
| Exposition WordPress | Sous-domaine dédié non indexé ; `wp-admin` protégé (double authentification, limitation de tentatives) ; REST utilisateurs désactivé ; XML-RPC désactivé ; aucun point d'accès WooCommerce utilisable sans clé |
| Coûts et marges | Table dédiée, capacité `massassi_view_costs` réservée à l'administrateur et au responsable ; **test automatisé** vérifiant qu'aucune réponse publique ne contient les mots/champs `cost`, `margin`, `fournisseur` |
| Rôles | Administrateur · Responsable production (coûts, commandes) · Commercial (commandes et devis, **sans coûts**) · Lecture seule |
| Données personnelles | Minimisation ; journaux sans nom/téléphone ; clients réels jamais dans seeds, captures ou tests |
| Abus | Limiteur de débit au niveau Vercel (pare-feu) et WordPress (le limiteur en mémoire actuel ne tient pas en multi-instances) ; anti-robot conservé |
| Intégrité | Prix, libellés et totaux recalculés côté WordPress ; le navigateur n'est jamais une source |
| Sauvegarde | Sauvegardes automatiques de la base et des médias **avec test de restauration** avant production (exigence `CLAUDE.md`) |
| Mises à jour | Politique d'extensions minimale, mises à jour testées en recette avant production |

---

## 8. Extensions nécessaires (natif d'abord)

| Besoin | Solution | Coût |
|---|---|---|
| Commerce, commandes, clients, stock, HPOS | **WooCommerce** | Gratuit |
| Planification | **Action Scheduler** (inclus) | Gratuit |
| Règles B2B, devis, coûts, API `massassi/v1`, webhooks | **`massassi-b2b`** (à développer) | Développement |
| E-mails fiables | WP Mail SMTP (gratuit) ou Brevo | Gratuit / selon volume |
| Sauvegardes | Celles de l'hébergeur, ou WPvivid (gratuit) | Gratuit |
| Sécurité | Pare-feu applicatif de l'hébergeur ; extension gratuite de durcissement si nécessaire | Gratuit |
| SEO technique | Géré dans Next.js (métadonnées, sitemap) ; WordPress en `noindex` | Aucun |

**Écartées volontairement** : extensions payantes de prix par paliers, de devis (« Request a Quote ») ou de tarification B2B ; constructeurs de pages (Elementor, etc.) puisque Next.js est le frontend ; GraphQL ; passerelles de paiement.

**Codes promotionnels** : WooCommerce sait gérer des coupons nativement. Le champ actuel du tiroir ne fait que transmettre un code. *Aucune promotion n'étant validée*, décision à prendre : supprimer le champ ou activer les coupons natifs.

---

## 9. Cache et fraîcheur des prix et disponibilités

| Donnée | Stratégie | Fraîcheur |
|---|---|---|
| Pages catalogue et fiches | ISR + tag `catalog` ; **invalidation à la demande** par webhook WooCommerce | Quasi immédiate après modification |
| Filet de sécurité | Revalidation périodique (durée = paramètre technique, **PROPOSITION**, à fixer en recette) | Borne maximale de péremption |
| Panier et checkout | `no-store`, appel direct au plugin | Toujours exact |
| Règles publiques (`/rules`) | Cache court + invalidation sur modification des réglages | Suit l'administration |
| Prix expirés | Action Scheduler + webhook | À l'échéance |
| Image et médias | CDN Vercel (`next/image`) | Standard |

**Garde-fou** : si WordPress est injoignable, le catalogue sert la **dernière version en cache** (jamais de page vide) ; panier et checkout passent au repli « e-mail prérempli » avec message clair.

---

## 10. Migration du catalogue

*Aucune opération avant validation. Étapes prévues, sur un environnement de recette uniquement.*

1. **Figer la source** : `products.json` (19 produits, 26 variations) + `agro-descriptions.ts` + images `public/massassi/products/`.
2. **Mapping** : produit → produit variable ; `variants[].size` → variation « Conditionnement » ; `sku` conservé (`MA-01-1`…) ; `slug` conservé pour garder les URL `/products/[slug]` ; catégorie → `product_cat` ; description courte/longue → champs WooCommerce ; images téléversées dans la médiathèque.
3. **Import** : import CSV natif de WooCommerce (produits variables), ou script WP-CLI reproductible versionné. Jamais de saisie manuelle non tracée.
4. **Prix** : les prix actuels du site sont importés **tels quels** ; l'écart de +500 FCFA avec le CSV de cadrage est à **confirmer** avant import.
5. **Coûts d'achat** : le CSV `prix_achat_confirme` est vide → table de coûts **vide**, à saisir par le responsable.
6. **Stock** : aucune quantité connue → gestion de quantité désactivée, statut « en stock » par défaut, à confirmer chaque semaine.
7. **Règles** : écrans d'administration vides ; saisie par le responsable après validation (§3).
8. **Commandes existantes** : **rien à migrer.** Aucune commande réelle n'a été enregistrée en production (aucun canal configuré) ; les fichiers du dossier local `.data/orders` ne contiennent que des essais.
9. **Contrôle** : script de comparaison (nombre de produits, SKU, prix, images, slugs) entre l'ancienne source et WooCommerce ; test des 26 conditionnements dans le parcours.
10. **Bascule progressive** par variable `CATALOG_SOURCE=json|woocommerce` : retour arrière immédiat en repassant à `json`.

---

## 11. Roadmap d'intégration (tailles relatives ; aucune date inventée)

Chaque phase se termine par une **validation du PO** (CLAUDE.md : un lot actif à la fois).

| # | Lot | Contenu | Sortie / critère | Taille |
|---|---|---|---|---|
| **0** | **Arbitrages** | Réponses aux questions du §13 | Règles du §3 tranchées ou explicitement différées | S |
| **1** | Socle WordPress de recette | Hébergement, WordPress, WooCommerce, HTTPS, sauvegardes, rôles, 2FA | Site de recette sécurisé, restauration testée | M |
| **2** | Plugin `massassi-b2b` MVP | Réglages, champs variation, `rules`, `cart/price`, coûts en table dédiée, tests | Règles administrables ; tests unitaires et de non-fuite des coûts | L |
| **3** | Migration du catalogue (recette) | §10 | Comparaison 100 % conforme | M |
| **4** | Adaptateur Next.js (lecture) | `lib/catalog` WooCommerce, ISR + tags, webhook de revalidation, `CATALOG_SOURCE` | Catalogue et fiche identiques à l'existant | M |
| **5** | Panier et checkout sur le plugin | `/api/panier` et `/api/commandes` en relais ; commandes « À confirmer » ; idempotence ; e-mails | Parcours complet, commandes visibles dans WooCommerce ; **fin du JSON** | M |
| **6** | Devis | Parcours devis, statuts, expiration, conversion | Un devis suivi de la demande à la commande | M |
| **7** | Recette et sécurité | QA nominal + exceptions, mobile, accès, fuite de coûts, charge légère, restauration | Rapport GO / NO GO | M |
| **8** | Mise en production | Bascule `CATALOG_SOURCE`, variables d'environnement, supervision, plan de retour | **GO explicite du PO**, distinct | S |

Dépendances : 2 avant 4 et 5 ; 3 avant 4 ; la règle « minimum global » (lot 0) conditionne la recette du lot 5.

---

## 12. Risques techniques

| Risque | Mitigation |
|---|---|
| Règles divergentes entre WordPress et Next.js | Une seule implémentation (plugin) ; Next.js n'affiche que ce que renvoie l'API |
| Fuite de coûts ou de marges | Table dédiée + capacité + test automatisé de non-fuite + revue sécurité avant lot 8 |
| WordPress indisponible | Catalogue servi depuis le cache ; repli « e-mail prérempli » ; supervision |
| Latence Vercel (région `iad1`) ↔ hébergeur WordPress | Mesure en recette ; choisir une région Vercel proche de l'hébergeur ; cache ISR pour tout ce qui n'est pas panier |
| Doublons de commandes | Clé d'idempotence + contrôle côté plugin |
| Dérive des prix en cache | Invalidation par webhook + filet périodique ; panier toujours `no-store` |
| Mises à jour WooCommerce cassantes | Recette avant production ; verrouillage des versions ; sauvegarde |
| Surface d'attaque WordPress | Durcissement §7, extensions minimales |
| Prix de commande modifié après envoi | Lignes figées ; modification = action explicite journalisée |
| Dépendance à un plugin maison | Code versionné, tests, documentation ; pas de logique cachée dans le thème |
| Contradiction publique (dégressif oui/non) | Arbitrage au lot 0, correction de la page concernée |

---

## 13. Décisions à prendre (bloquantes pour le lot indiqué)

| # | Question | Lot |
|---|---|---|
| Q1 | **Minimum global** : retenez-vous 100 000 FCFA ? Tous clients ? Avec ou sans transport ? Sous le seuil : refus ou bascule en devis ? (Aucune trace écrite trouvée.) | 2 / 5 |
| Q2 | **Tarifs dégressifs** : oui ou non ? Si oui : par produit ou par segment, quels paliers ? Sinon, corriger l'accueil (« dégressifs ») | 2 / 5 |
| Q3 | Minimums par conditionnement : valeurs (ou rester « communiqué à la confirmation ») | 5 |
| Q4 | Devis : objet WooCommerce avec statuts propres (proposé) ou type dédié ? Durée de validité ? | 6 |
| Q5 | Hébergement WordPress (budget, région) et sous-domaine | 1 |
| Q6 | Prix : l'écart de +500 FCFA par rapport au CSV de cadrage est-il voulu ? | 3 |
| Q7 | Codes promo : supprimer le champ ou activer les coupons natifs ? | 5 |
| Q8 | Clients : commande sans compte (actuel) ou compte client obligatoire ? Segments à gérer ? | 5 |
| Q9 | E-mail : qui reçoit les commandes, quel expéditeur (domaine vérifié) ? | 5 |
| Q10 | Acompte avant achat : oui/non, montant ou pourcentage | hors lot (DEV-09) |

---

## 14. Plan de test (QA) à prévoir pour les lots 2 à 7

- **Règles** : minimum global, minimum par conditionnement, paliers (bornes : n−1, n, n+1), prix expiré, variante indisponible, quantités invalides (0, décimale, négative, trop grande), doublons.
- **Parcours** : catalogue → fiche → tiroir → panier → checkout → confirmation, desktop et mobile (réseau lent), commande valide et invalide.
- **Commande** : idempotence (double envoi), WordPress indisponible, prix modifié entre panier et envoi, clé API invalide, signature expirée.
- **Sécurité** : aucune clé dans le bundle navigateur ; aucune réponse publique ne contient coûts/marges ; accès par rôle ; REST non autorisé refusé ; limiteur.
- **Données** : migration (comparaison SKU/prix/slug/images) ; restauration de sauvegarde ; commandes figées après changement de prix du catalogue.
- **Cache** : modification d'un prix → visible côté site sans redéploiement ; panne WordPress → catalogue encore servi.
- **Préservation** : le design, le tiroir et les pages `/cart` et `/checkout` ne changent pas visuellement.

Critères de sortie : GO / NO GO documenté (modèle `qa-release`), aucun item critique en échec, restauration testée.

---

## 15. Ce que cette étape n'a pas fait

Aucune installation, aucune création de compte ou d'hébergement, aucune migration, aucun appel à un WordPress MASSASSI (il n'existe pas encore), aucune modification du code applicatif. Les points « à vérifier » (exposition des métadonnées par l'API, fonction native de coût des marchandises selon la version de WooCommerce) sont des **vérifications de recette**, pas des faits établis.
