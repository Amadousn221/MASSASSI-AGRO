# MASSASSI-AGRO — Contrat de liaison design / développement métier
2026-12-10. Référence stable technique : dev-06-requests, 5a8fa05b3740b030c1b1d5a47adae61e2429c98f, trois CI SUCCESS. DEV-07 en cours sur dev-07-procurement, base 1a59e9f ; ne pas considérer son SQL candidat comme validé. Ce document décrit le code inspecté, non une spécification de fonctions encore inexistantes.

## 1. Organisation
Astra (Work) : design-home-v2 ou branche design choisie par le PO, sélection/assemblage des sections Ambaz, contenu et styles de l'accueil. ChatGPT : dev-07-procurement puis lots métier. Le PO valide les visuels. Chaque agent vérifie les SHA distants et garde les commits de son périmètre. Ne pas fusionner main, ne pas force-push, ne pas déployer. Ne pas écraser le travail de l'autre agent. Utiliser le contrat ci-dessous et les fichiers source au SHA correspondant. Si une modification de contrat paraît nécessaire, la documenter et demander une coordination plutôt que l'implémenter dans le chantier design. Au moment de l'intégration, examiner les deux diffs depuis leur ancêtre commun, intégrer sur une branche de recette dédiée et rejouer les trois CI ; ne pas écraser intégralement le dossier applicatif.

## 2. Application
Dossier : ambaz-nextjs-v2-[Updated]/ ; Next.js App Router, TypeScript, npm lock. DEMARRER-AMBAZ.cmd à la racine, http://127.0.0.1:3000. Conserver la page actuelle /home/grocery-shop et préparer une V2 locale isolée avant validation PO. Les routes de démonstration restent bloquées par src/proxy.ts ; une galerie de travail doit être isolée, jamais réexposée publiquement. Préserver noindex, les garde-fous et les dépendances. Les images de référence du template ne sont pas des photos réelles de produits MASSASSI-AGRO.

## 3. Routes stables pour le design
| Route | Usage |
|---|---|
| / ou /home/grocery-shop | Accueil actuel |
| /grocery/shop | Catalogue professionnel ; q et category |
| /grocery/product/[slug] | Fiche d'une référence publiée |
| /grocery/about | Présentation, #offres et #fonctionnement |
| /grocery/contact | Contact en préparation, formulaire désactivé |
| /login | Compte professionnel |
| /login?espace=personnel | Personnel avec MFA pré-enrôlé |
| /cart | Panier et historique des demandes si le flag local est activé |
| /checkout | Redirection vers panier, aucun paiement |
| /register, /reset-password | Pages de présentation ; inscription/récupération non activées |

## 4. Contrats catalogue
| API GET | Réponse / limites |
|---|---|
| /api/grocery-products?q=...&category=...&page=1&limit=12&sort=name-asc | products, pagination {currentPage,totalPages,totalProducts,hasNext,hasPrev}, filters ; source supabase/demo sur la liste |
| /api/grocery-search?q=... | products (max 6), suggestions (max 5), source supabase en mode connecté |
| /api/grocery-products/[id-ou-slug] | product, source supabase en mode connecté ; 404 si référence absente |
| /api/catalogue | API Supabase brute, pagination, slug/category ; ne pas l'utiliser pour remplacer les hooks Ambaz existants sans besoin |
En mode connecté, catégorie et recherche, tri nom asc/desc et pagination sont pris en charge ; autres filtres/sorts du template ne sont pas des fonctions validées. Limite pilote du snapshot 1000 produits ; 503 sur échec, jamais de fallback démo. Sans configuration locale : mode démo. Les produits en base doivent être publiés avec catégorie visible. La base commerciale initiale est vide.
Réutiliser les hooks src/features/products/hooks/useProducts.ts et useProduct.ts, leurs options endpoint grocery, le service src/services/api.ts et GroceryProductCard. Pour recherche, conserver SearchDrawer et endpoint grocery. Ne pas importer directement src/data/grocery-products pour construire une section présentée comme un catalogue réel.

## 5. Données et présentation
Type src/types/product.ts : Product.catalogue?.packagings[] = {id,code,label,unit,quantity,availability,amountXof,validFrom,validUntil}. availability = a_confirmer ou indisponible. amountXof : entier XOF ou null. Le tarif est celui du conditionnement, non nécessairement le kg. Ne jamais déduire le prix de product.price ni la disponibilité de product.availability en mode connecté : valeurs null sur le fil, sentinelles historiques 0/out-of-stock dans l'adaptateur client pour compatibilité. Utiliser src/lib/catalogue/presentation.ts (formatXof, cataloguePriceLabel) et le conditionnement sélectionné. null = Tarif à confirmer, pas gratuit ; sans images = Photo à venir. Ne pas afficher de prix fictifs, stock garanti, promotion, avis, statistiques ou nombre de clients non validé. Ne pas utiliser des photos de référence comme images réelles du produit. Présenter états chargement, vide, erreur et indisponible. Ne pas exposer les coûts fournisseurs.

## 6. Comptes et demandes — contrats à préserver
GET/POST/DELETE /api/account/session : connexion, session, déconnexion. GET et POST réussis renvoient status authenticated, user_id et customers [{id,business_name,segment}]. Le serveur vérifie l'identité et l'entreprise. /api/staff/session et /api/staff/access : personnel et rôles avec MFA, pas d'accès admin implicite.
POST /api/order-requests : {customer_id,request_key,request_items:[{packaging_id,quantity,expected_amount_xof}]}, Origin contrôlé, en-tête X-Massassi-Actor attendu par UI pour détecter changement de session. 201 nouvelle demande, 200 rejeu, 409 conflit ou catalogue_changed, 401/403 refus, 503 indisponible. GET /api/order-requests?customer=<uuid> : requests de l'entreprise autorisée, historique borné. Statut demande non engageante ; montant indicatif nullable, aucun paiement. Réutiliser src/store/professionalCartStore.ts, CartPageContent, CartDrawer, GroceryHeaderActions et ProductDetailContent. Ne pas remplacer le panier pro par le store historique retail. Une demande en attente réseau conserve sa clé par onglet ; pas de retry automatique silencieux, ne pas effacer pending ni recalculer son payload. Le brouillon avant transmission est en mémoire, pas de promesse de persistance inter-onglet. Conserver le flag et le refus des références non disponibles.
La nouvelle API /api/staff/procurement est candidate DEV-07, non requise pour le design public. Pas de stock réel, achat ferme ou interface administrative opérationnelle à ce stade.

## 7. Recette et configuration
Mode démo : démarrer le lanceur sans .env.local ; les commandes restent fermées. Pour une recette connectée, suivre docs/quality/DEV-03-RECETTE-WINDOWS.md et README.md. Configuration dans le dossier Ambaz : SUPABASE_LOCAL_URL=http://127.0.0.1:54321, SUPABASE_LOCAL_PUBLISHABLE_KEY (clé publishable locale, jamais de clé privilégiée), MASSASSI_LOCAL_APP_ORIGIN=http://127.0.0.1:3000, MASSASSI_CATALOGUE_MODE=supabase, MASSASSI_ORDER_REQUESTS_ENABLED=1 uniquement pour recette avec données fictives contrôlées. Aucun secret ou .env.local dans Git. Les tests CI synthétiques ne créent pas de produits sur le poste. Ne pas lier de projet cloud, ne pas reset la base locale pour tester le design.
Les trois CI de référence : 48523264750 (SQL/Auth/catalogue/panier/Chromium connecté), 48523264719 (Ambaz build/smoke/responsive/lint/audit), 48523264726 (socle). Pour une branche design, la CI racine seule ne suffit pas ; lancer la recette Ambaz et, avant intégration, la recette SQL connectée sur la branche combinée. Ne pas supprimer les tests, ni désactiver le lint. Aucun résultat de la future V2 présumé.

## 8. Transmission design vers métier
Remettre branche + SHA, base exacte, liste des fichiers modifiés, composants Ambaz choisis et provenance, capture 360/390/768/1280, tests exécutés et résultats, limites. Signaler les fichiers partagés (header/footer, navigation, catalogue et panier) éventuellement touchés. Le contrat reste valable jusqu'à modification documentée ; en cas de divergence, lire la version source correspondante et signaler. Aucun changement d'accueil dans ce commit de documentation.

## Mise à jour DEV-07 — 2026-12-10
Fournisseurs et intentions d'achat : CI 48525262266 SUCCESS, migration intégrée. Nouvelle extension interne candidate procurement pour achats enregistrés et réceptions ; aucun changement des API publiques, du panier ni des composants accueil. Ne pas exposer ces ressources dans le site public ; la vue cumul reçu n'est pas un indicateur de stock disponible.

DEV-07 : projection candidate interne received-lots (réceptions acceptées, pas stock disponible), réservée aux opérations MFA. Aucun changement du contrat public.

Achats enregistrés/réceptions : CI 48528362704 SUCCESS, migration CLI intégrée. Projection received-lots candidate. Pas de modification du contrat public ni de promesse de stock.

Stock physique candidat DEV-07 : vue interne des reçus acceptés moins pertes enregistrées, aucune disponibilité commerciale, aucun changement aux API publiques.

Stock physique (réceptions acceptées moins pertes) validé CI 48529270395 ; migration intégrée. Aucune disponibilité commerciale ni réservation active, contrat public inchangé.

Confirmation candidate DEV-07 : /api/order-confirmations?request=<uuid> GET renvoie offre/commande (null si inexistante), POST offre Opérations AAL2 et acceptation membre actif sous flag local. Le statut historique des demandes reste demande. Interface non raccordée ; ne pas afficher de commande confirmée ni garantie de stock sans preuve de l'API. Aucun changement des composants accueil.

Confirmation : backend local validé CI 48536074438, migration intégrée. Interface encore non raccordée ; aucun engagement réel.

Allocation candidate : stock-lots interne inclut reserved_quantity, available_quantity et dispatched_quantity ; POST stock-event réservé aux opérations MFA. Disponibilité interne non garantie commerciale, aucun changement du catalogue public. Aucun composant accueil modifié.
