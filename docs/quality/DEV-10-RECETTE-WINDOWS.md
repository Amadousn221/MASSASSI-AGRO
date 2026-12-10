# DEV-10 — Recette locale complète Windows
Statut : candidat, exécution physique Windows non vérifiée. Base dev-10-pwa, 91e2ea5 : correctif restauration en CI. Ne pas exposer au réseau ni utiliser de données commerciales.

## Démarrage
1. Récupérer la branche dev-10-pwa dans un dossier distinct de la copie de travail actuelle. Ne pas écraser le travail de design ni fusionner main.
2. Node 24, Docker Desktop, Supabase CLI 3.1.0. Vérifier pare-feu Windows, réseau de confiance et ports libres. Suivre [DEV-03 Windows](DEV-03-RECETTE-WINDOWS.md) pour créer/vérifier le réseau loopback et démarrer le stack local. Ne pas réinitialiser un stack peuplé. Si migrations différentes, arrêter et examiner l'historique ; pas de migration automatique.
3. Double-cliquer DEMARRER-RECETTE.cmd ou exécuter `powershell.exe -NoProfile -File scripts/demarrer-recette.ps1`. Respecter la politique PowerShell locale ; si elle bloque, utiliser la procédure manuelle avec variables de la session, ne pas modifier la politique globale. Le lanceur ne démarre ni n'arrête Docker, ne crée pas de base, ne modifie aucun .env, compte, rôle ou migration. Il exige des ports Docker loopback, un historique exact, le port 3000 libre et une clé publishable locale. Les modules sont activés seulement dans la session du lanceur.
4. Ouvrir http://127.0.0.1:3000. Le lanceur historique DEMARRER-AMBAZ.cmd reste disponible pour le design seul. Une base vierge est volontairement vide.

## Jeux de données synthétiques à préparer
Dans Studio local http://127.0.0.1:54323, créer quatre comptes distincts confirmés : massassi-recette-client-a@example.invalid, massassi-recette-client-b@example.invalid, massassi-recette-ops@example.invalid, massassi-recette-finance@example.invalid. Choisir des mots de passe différents et forts, ne jamais les partager. Vérifier que la base est exclusivement une base de recette sans données réelles. Exécuter le script SQL de provisionnement fourni, une seule fois : il refuse les comptes déjà provisionnés et les références existantes. Aucun stock ni règlement fictif créé automatiquement. Enrôler et vérifier le TOTP via le parcours personnel avant accès staff.

## Parcours à tester
| Parcours | URL | Résultat attendu |
|---|---|---|
| Catalogue | /grocery/shop | Conditionnement de test publié, tarif indicatif synthétique |
| Client A | /login | Sa propre entreprise, demande non engageante, panier |
| Client B | /login | Autre entreprise, aucune donnée de A |
| Opérations | /login?espace=personnel puis /staff/operations | AAL2 ; offres, achats, réception, réservation et sortie |
| Logistique | /staff/logistics | Affectation, départ, livraison partielle puis complète |
| Finance | /staff/finance | AAL2 ; rapprochement manuel, corrections, marges, rapports |
| Client | /order-offer?request=identifiant | Offre acceptée et suivi livraison/règlement |
| PWA | navigateur compatible | Manifeste, mode installable, page neutre hors réseau |

Cas refusés : compte d'une autre entreprise, accès staff sans MFA, quantité supérieure au stock, paiement au-delà du solde, nouvelle écriture identique, modification d'une écriture historique. Une perte réseau ne doit pas envoyer une commande en arrière-plan. Vérifier état réel avant réessai. Pour données synthétiques de provisionnement, le tarif de 1500 FCFA est une fixture, pas une offre commerciale.

## Arrêt et limites
Ctrl+C pour Next.js, puis si souhaité `supabase stop` depuis la racine. Jamais `--no-backup`, `db reset`, `db push`, `link`. Ne pas publier de captures avec clés/tokens, mots de passe, données personnelles. Le poste Windows et les appareils physiques restent à valider. Les métriques CI portent sur catalogue de démonstration. La restauration et migration historique peuplée restent des gates distinctes. Aucun GO pilote ou production.
