# Connexion sécurisée Next.js (Vercel) ↔ WordPress + WooCommerce (Hostinger)

Version 1.0 · 19/12/2026 · Statut : **architecture préparée, aucune connexion établie.** En attente de l'URL WordPress et des accès, à fournir par le PO. Remplace l'idée d'un WordPress local (W1 initial, abandonnée le 19/12/2026).

## 1. Principes

1. **Navigateur → Next.js uniquement.** Le navigateur ne parle jamais à WordPress : pas d'URL de l'API, pas de jeton, pas de variable `NEXT_PUBLIC_*` liée à WordPress.
2. **Next.js (routes serveur Vercel) → WordPress**, en HTTPS, avec un compte technique dédié. Identifiants dans les variables d'environnement Vercel, jamais dans Git, le navigateur ni les journaux.
3. **WordPress est l'autorité** des règles commerciales et des prix (décision PO du 19/12). Next.js relaie et affiche ; il n'applique aucune règle indépendante.
4. **WordPress est un backend permanent de production.** Ce qui est testé avant les clients l'est donc par isolement de l'intégration, pas par un autre serveur (§3).
5. **Notifications centralisées côté WordPress** : à terme, Next.js n'envoie plus d'e-mail quand `STORE_DRIVER=wordpress` (pas de doublon).

## 2. Flux

```
Navigateur ──HTTPS──> Next.js /api/* (Vercel, serveur) ──HTTPS + mot de passe d'application──> WordPress
                       │  valide, limite le débit,          /wp-json/massassi/v1/{rules,cart/price,orders,quotes}
                       │  anti-robot, clé d'idempotence     plugin massassi-b2b : capacités minimales, journal d'audit
                       └─ ne renvoie au navigateur que des champs publics (jamais coût, marge, secret)
```

- API privée dédiée `massassi/v1` (plugin `massassi-b2b`), pas l'API WooCommerce générique : le compte technique ne reçoit que les capacités nécessaires (créer une commande « À confirmer » / une demande de devis, lire les règles publiées). Il ne peut ni lire les clients, ni modifier un prix, ni accéder à l'administration.
- Authentification retenue pour démarrer : **mot de passe d'application WordPress** (natif, révocable, HTTPS obligatoire), lié à un utilisateur technique. À confirmer en W0 bis ; alternative : jeton signé géré par le plugin.
- Contrat : timeout 8 s, une nouvelle tentative maximum sur erreur réseau ou 5xx, **jamais sur 4xx** ; clé d'idempotence transmise à chaque création ; réponses d'erreur normalisées sans détail interne.
- Lectures du catalogue et des règles : cache serveur court, **repli sur la dernière valeur valide** si WordPress est injoignable ; jamais de prix inventé (message clair + repli e-mail pour les demandes).

## 3. Tester sans exposer les clients (WordPress est déjà en production)

| Couche | Mécanisme | État |
|---|---|---|
| Interrupteur | `WP_INTEGRATION_ENABLED` (défaut absent = 0) : sans lui, aucune connexion, même si les identifiants existent | codé, testé |
| GO production | Sur Vercel `VERCEL_ENV=production`, il faut en plus `WP_PRODUCTION_GO=1` (décision du PO) | codé, testé |
| Environnements Vercel | Variables WordPress définies d'abord **uniquement pour « Preview »** ; Production inchangée tant que la recette n'est pas validée | à faire à la réception des accès |
| Données de recette | Commandes et devis de test marqués (préfixe de référence `TEST-`, statut dédié) et purgés ; aucun client réel | à concevoir avec le plugin |
| Visibilité WordPress | Site WordPress non indexé (noindex), `wp-admin` protégé, REST limitée à `massassi/v1` en écriture ; page d'accueil WordPress sans contenu public | à vérifier à la réception |
| Staging | Hostinger propose, selon le plan, un clone « staging » du site : à utiliser pour installer/mettre à jour le plugin avant production, si le plan le permet (à vérifier, pas supposé) | à vérifier |
| Sauvegarde | Sauvegarde complète et **restauration testée avant la première installation du plugin** | prérequis |
| Retour arrière | Remettre `STORE_DRIVER=json`/`WP_INTEGRATION_ENABLED=0` suffit à couper l'intégration sans redéploiement de code | par conception |

## 4. Variables d'environnement (voir `.env.example` de l'application)

`STORE_DRIVER`, `WP_INTEGRATION_ENABLED`, `WP_PRODUCTION_GO`, `WP_API_BASE_URL`, `WP_API_USER`, `WP_API_APP_PASSWORD`, `WP_API_TIMEOUT_MS`, `WP_API_RETRIES`.
Module : `src/lib/massassi/wordpress/config.ts` (valide HTTPS, URL sans identifiants, bornes des délais, GO production ; expose une description sans secret). 7 tests.

## 5. Ce qui est à fournir par le PO (rien n'est demandé tant que ce n'est pas nécessaire)

1. URL de base de WordPress (HTTPS) et confirmation de l'accès à `wp-admin`.
2. Un compte administrateur **temporaire** pour installer le plugin et créer le compte technique (ou le faire soi-même selon les instructions) ; le mot de passe n'est pas à coller dans le chat : saisie directe dans Vercel ou fichier local ignoré par Git.
3. Plan Hostinger (staging disponible ? sauvegardes ? SSH ? version PHP).
4. Projet Vercel concerné et accord pour y ajouter des variables **Preview** (jamais Production sans GO).

## 6. Garde-fous conservés

Aucune écriture vers WordPress sans accord ; aucune modification des produits, prix, réglages ou thème existants du WordPress sans validation ; premier contact en **lecture seule** (version de WordPress, plugins actifs, état de WooCommerce) avant toute installation ; aucun déploiement ni changement DNS/domaine.
