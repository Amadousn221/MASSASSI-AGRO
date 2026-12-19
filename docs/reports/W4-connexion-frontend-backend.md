# Rapport W4 — Connexion frontend ↔ WordPress (preview)

Date : 19/12/2026 · Branche : `refonte-accueil` (commit `5464b48`, poussé) · Statut : **recette preview faite, en attente de validation du PO**. Aucune activation en production. Brevo non activé.

## 1. Contrôles avant W4
- Tables d'idempotence et d'audit : structure intacte (clé primaire + unicité de la référence), vidées des seules lignes de test.
- Commits locaux présents ; recherche de secrets dans les fichiers suivis (clés privées, mots de passe d'application, adresse IP et identifiant SSH, `xkeysib-`, `sk_live`, `DB_PASSWORD`) : aucune occurrence, y compris dans l'index du commit W4.
- `.gitignore` exclut `.env*` (le seul `.env.example`, sans valeur, a été ajouté de force), `.data/`, sauvegardes, dumps.

## 2. Livré
| Élément | Détail |
|---|---|
| `WordPressStore` + client | appel serveur uniquement, pas de suivi de redirection, délai par tentative, reprises limitées sur erreurs transitoires avec la même clé, erreurs typées sans secret ni donnée client |
| Mode strict (`STORE_DRIVER=wordpress`) | aucun repli JSON ni e-mail ; 503 (non configuré) / 502 (échec) explicites |
| Idempotence | clé = empreinte du contenu ; même clic ou même contenu = rejeu (même référence) ; contenu modifié = nouvelle demande |
| Routes | `/api/devis`, `/api/commandes` (clé d'idempotence ajoutée au formulaire de commande) |
| Plugin 0.1.2 | action `massassi_b2b_event` sans donnée personnelle, profils du site acceptés (hôtel, grossiste) |
| Événements + Brevo | architecture et configuration préparées, **inactives** (voir `architecture/evenements-et-brevo.md`) |
| Audit | `architecture/audit-formulaires-et-parcours.md` |
| Accueil | section « Prix de la semaine » (nom sous l'image, conditionnement, mention de paliers conditionnelle, note « prix indicatifs ») |
| Cadrage W5 | `architecture/roadmap-w5-tarification-dynamique.md` |

## 3. Tests
- Next.js : `npm run test:rules` **69/69**, `tsc --noEmit` propre. Plugin : `php tests/run.php` **42/42**.
- **Recette en preview Vercel** (déploiement `…g2g9kvtrl…`, portée Preview, protection Vercel conservée ; données marquées `TEST-W4-RECETTE`) :

| Cas | Résultat |
|---|---|
| Devis depuis `/api/devis` | 201, référence WordPress `D-…` |
| Même devis renvoyé (double clic) | 200, **même référence**, 1 seul enregistrement |
| Commande depuis `/api/commandes` | 201, référence `C-…`, total 25 000 FCFA (prix du catalogue serveur) |
| Commande renvoyée | 200, même référence, 1 seule commande |
| WordPress indisponible (plugin désactivé quelques secondes) | **502 `send_failed`**, aucun enregistrement créé, aucun JSON, aucun e-mail |
| Rétablissement + même clé | 201, enregistrement créé normalement |
| Côté WordPress | 1 devis, 1 commande, journal d'audit `created`/`replayed`, aucune donnée personnelle dans l'audit |
| Réponses publiques | uniquement `ok`, `ref`, `stored`, `replayed`, `notified` : ni URL WordPress, ni identifiant, ni coût |
| Site WordPress | HTTP 200 pendant et après |

Non réalisé : parcours manuel complet dans le navigateur de la preview (formulaires saisis à l'écran) ; la recette a utilisé les routes API avec les mêmes charges que les formulaires.

## 4. Sécurité et isolation
- Variables `WP_*` et `STORE_DRIVER=wordpress` posées **uniquement en portée Preview**. Production : aucune variable ; `WP_PRODUCTION_GO` jamais défini → l'intégration reste éteinte en production.
- Mot de passe d'application dédié `vercel-preview-w4` (compte technique à capacités minimales) : créé et transmis à Vercel sans affichage, stocké comme secret sensible. **Il reste actif pour que la preview fonctionne** ; à révoquer à la fin de la validation (ou sur demande).
- Intervention WordPress limitée au répertoire autorisé. Désactivation du plugin pendant quelques secondes pour le test de panne, puis réactivé et vérifié.
- Données de test supprimées : 2 devis, 1 commande, lignes d'idempotence et d'audit (tables à 0). Notifications WordPress toujours désactivées.

## 5. Réserves restantes (W3 et W4)
1. Stock et e-mails non testables avec de vrais produits avant l'import du catalogue (W5.1) ; les commandes utilisent des lignes libres.
2. Solutions transitoires T1–T9 toujours actives (`architecture/solutions-transitoires-w3.md`).
3. Session non administrateur inexpliquée vue pendant la recette W3 ; aucun compte client n'existe dans WordPress.
4. Boîte d'envoi des événements : le répartiteur Next.js déduplique et reprend **en mémoire** seulement ; la durabilité viendra avec la boîte d'envoi WordPress (W4.1).
5. Formulaires newsletter simulés, comptes décoratifs, pas de formulaire de contact ni de réservation (voir l'audit).
6. Pages du thème d'origine toujours présentes (à retirer avant mise en ligne).
7. Une preview Vercel automatique du même commit a été construite **sans** les variables (elle utilise le stockage non configuré) : sans effet, mais deux déploiements coexistent ; une tentative de déploiement par CLI a échoué (répertoire racine du projet) sans conséquence.

## 6. Retour arrière
- Frontend : supprimer les variables Preview `STORE_DRIVER` / `WP_INTEGRATION_ENABLED` (ou les passer à `json` / `0`) puis redéployer ; ou revenir au commit `fda9adf`.
- Plugin : restaurer `backups-massassi/avant-w4/old-0.1.1` (sauvegarde de la base à côté).
- Mot de passe d'application : `wp user application-password delete massassi-tech <uuid>`.

## 7. Décisions attendues du PO
1. Valider W4 (ou lister les corrections).
2. Maintenir ou révoquer le mot de passe d'application de la preview.
3. Lancer W4.1 : fournir compte Brevo, domaine d'envoi, gabarits, destinataires internes.
4. Lancer W5.1 : fournir le catalogue réel et ses conditionnements.

**Verdict technique : GO CONDITIONNEL** (preview uniquement) · **Validation PO : EN ATTENTE**
