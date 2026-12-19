# Rapport — Devis B2B, phase 1 (formulaire, reprise du panier, interface de stockage)

- Date : 19/12/2026 · Branche : `refonte-accueil` · Commit : aucun (travail local non commité)
- Validation PO : **VALIDÉ le 19/12/2026** (phase 1 et choix WordPress Headless + WooCommerce)
- Périmètre autorisé : phase 1 uniquement. Phases 2 et 3 du devis et intégration WordPress : **non démarrées**.

## Réalisé
- Interface `RecordStore` (`src/lib/massassi/store/`), stockage JSON réservé aux tests locaux ; `STORE_DRIVER=wordpress` : erreur explicite.
- `/api/devis` : prix du catalogue serveur, idempotence, traitement manuel systématique, aucun coût ni marge.
- Formulaire `/commande` : retrait/transport, zone, date souhaitée, besoin hors catalogue ; panier **non vidé** ; « Vider mon panier » explicite.
- Bouton « Transformer mon panier en demande de devis » (`/cart`) ; entrées « Commandez directement / Demandez un devis ».
- Correction issue de la recette mobile : la zone tactile du bouton « Retirer » passait de 21 px à 44 px (`home.css`).
- Documents : V5.1, audit natif/extension, gestion des règles, roadmap W0 à W6 ; CLAUDE.md v1.1, TASKS.md, 11-RISQUES, ADR : Supabase remplacé par WordPress/WooCommerce.

## Commandes et résultats
| Contrôle | Résultat |
|---|---|
| `npm run test:rules` | **PASS** : 28/28 |
| `tsc --noEmit` | une seule erreur, dans `.next/types/validator.ts` (fichier généré obsolète, référence `pages/about/page.js`), sans lien avec ces changements ; aucune erreur dans `src/` |
| API réelle `/api/devis` | **PASS** : 201 ; rejeu même clé 200 + même référence ; 422 (zone manquante, quantité 0) ; robot ignoré ; limiteur 429 après 5 demandes valides en 10 min |
| Desktop, erreurs | **PASS** : 5 champs obligatoires, focus sur le premier ; téléphone, e-mail, date passée, zone de livraison ; mise à jour en direct |
| Desktop, soumission | **PASS** : 201, confirmation avec référence, mention « pas une commande ferme », panier conservé, fichier enregistré avec besoin hors catalogue, zone, date |
| Mobile 390 px (cadre de largeur fixe), erreurs et soumission | **PASS** : aucun débordement horizontal ; confirmation lisible ; bouton « Vider mon panier » ; sans panier : bouton absent, demande enregistrée (`source: formulaire`) |
| Bannières d'erreur 429 / 500 / 503 / réseau | **PASS en simulation** : réponses simulées dans le navigateur (le serveur réel n'a pas été mis en erreur) ; saisie conservée, bouton réactivé, message adapté, lien e-mail ou contact. Le 429 réel est vérifié séparément côté API |
| Revue visuelle | captures desktop et mobile relues |

## Limites et non testé
- Mobile émulé par un cadre de 390 px dans Chrome de bureau, pas sur un téléphone réel ; pas de test tactile réel.
- E-mail de notification non testé (Resend non configuré en local) : `notified: false`.
- Pas de test automatisé du navigateur (parcours scripté par JavaScript) ; pas de lecteur d'écran.
- Les trois autres navigateurs, Safari/iOS notamment, ne sont pas testés.
- Le bouton flottant « retour en haut » du gabarit recouvre à droite une partie des messages d'erreur en bas d'écran mobile (comportement du gabarit, non modifié).

## Risques, rollback
- Risque : les fichiers JSON ne sont pas durables ; ne pas utiliser en production (la route répond 503 sans stockage configuré).
- Rollback : `git restore` des fichiers modifiés et suppression de `src/lib/massassi/store/`, `quote-request.ts`, `tests/quote-store.test.cjs`, `public/massassi/categories/` ; aucune base ni service externe touché.
- Données de test : les fichiers `.data/orders/devis` et `_idem` créés par la recette ont été supprimés (dossier ignoré par Git) ; les commandes `C-*` existantes n'ont pas été touchées.

## Verdict
Technique : **GO CONDITIONNEL** pour la phase 1 en local ; condition avant toute mise en ligne : stockage durable WordPress (étape W4) et recette sur appareils réels. Prochaine action autorisée : validation de l'architecture détaillée (roadmap W0).
