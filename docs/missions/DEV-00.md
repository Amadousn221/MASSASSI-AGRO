# DEV-00 — Cadrage technique et préparation du MVP
Mission autorisée par le Product Owner le 2026-12-09. Exécution par ChatGPT via GitHub ; audit local Windows non réalisable à distance sans accès distinct. Aucun développement applicatif dans ce lot.

## 1. Rôle et objectif
Agis en Senior Software Architect, Product Engineer et Security Engineer. Lis CLAUDE.md, TASKS.md, README.md et les documents métier présents dans le dossier local. Prépare une décision d'architecture exploitable pour DEV-01, sans transformer les hypothèses en faits. Respecte le périmètre et les règles permanentes.

## 2. Audit local obligatoire
- Confirmer le répertoire courant, l'arborescence utile (exclure .git, node_modules, caches et secrets), git status, branche, dernier commit, remote sans credentials et divergence éventuelle avec GitHub.
- Inventorier les documents existants, leurs versions, les éventuels conflits ou fichiers manquants. Ne pas lire ou afficher le contenu des secrets.
- Vérifier les versions effectivement installées de Node, pnpm, npm, Git et, si disponibles, Docker et Supabase CLI. Ne rien installer, mettre à jour ou démarrer.
- Identifier les travaux non commités. Ne pas écraser, supprimer, déplacer ou synchroniser de force. Ne pas lancer git pull si des modifications locales risquent d'être affectées.

## 3. Produit et MVP
Concevoir un distributeur B2B, non une marketplace. Distinguer grands acheteurs, grossistes et détaillants ; proposer un espace de commande simple et un back-office unique. Prévoir regroupement des commandes individuelles par zone et créneau sans perte de traçabilité. Les volumes, prix, seuils, zones, jours, approvisionnements et modalités de règlement demeurent paramétrables et non confirmés.
- Décrire les acteurs, parcours client et opérateur, les modules indispensables, les exclusions et la frontière entre demande de commande et commande confirmée.
- Comparer achat après commande et stock anticipé, et préciser les conséquences métier ; ne pas trancher sans le PO.
- Proposer une matrice des rôles (visiteur, client, opérateur, administrateur ; autres rôles seulement si justifiés), avec droits de lecture/écriture et accès aux coûts.
- Décrire les scénarios nominal, rupture, livraison partielle, annulation, erreur de prix, double soumission et réseau interrompu.
- Classer exigences MUST/SHOULD/COULD/HORS MVP et CONFIRMÉ/PROPOSITION/À VALIDER. Relier chacune à une source ou une hypothèse explicite.

## 4. Architecture et coûts
Comparer brièvement deux architectures réalistes : un monolithe modulaire Next.js/TypeScript/PostgreSQL/Supabase, et une alternative simple justifiée. Évaluer coût de démarrage/exploitation, maintenance, compétences, sécurité, expérience mobile, portabilité, sauvegardes, dépendances et complexité. Ne pas utiliser de prix non vérifiés. Vérifier les versions supportées et compatibilités depuis la documentation officielle si accès réseau ; sinon indiquer NON VÉRIFIÉ. Recommander un choix sans le déclarer adopté.
- Proposer versions épinglées, gestionnaire de paquets, organisation du code, séparation des domaines, limites client/serveur, test tooling et script verify ; préciser les choix qui peuvent attendre.
- Proposer stratégie UI : mobile-first, site public distinct de l'espace client et admin, design system cohérent ; pas de choix graphique arbitraire.
- Décrire environnements local/recette/production, gestion des secrets, déploiements, sauvegarde/restauration, logs et coût prévisionnel à vérifier. Aucun compte ou service cloud à créer.
- Proposer stratégie PWA légère et progressive, sans cache de données privées ni envoi de commandes silencieux hors ligne.

## 5. Modèle et sécurité
Présenter un modèle conceptuel (pas de SQL exécutable) : clients, utilisateurs, produits, conditionnements, tarifs, commandes/lignes, fournisseurs, achats/lignes, réceptions, disponibilité/réservations selon modèle choisi, zones/créneaux, lots de livraison, règlements, audit.
Préciser relations, unités, montants entiers XOF, instantanés de prix, cycles d'état distincts, contraintes et invariants. Distinguer disponibilité publiée du stock physique. Proposer contrôles d'accès côté serveur, isolation des clients, RLS si retenue, transactions, idempotence, validation, audit et tests négatifs. Ne pas fixer un mécanisme de paiement ni une règle fiscale sans décision.

## 6. Livrables locaux
Créer uniquement de la documentation Markdown :
- docs/reports/DEV-00.md : inventaire, constats, synthèse, limites, verdict, preuves et plan DEV-01 ;
- docs/product/MVP.md : parcours, périmètre, exclusions, exigences et décisions ouvertes ;
- docs/architecture/ARCHITECTURE-V1.md : proposition, alternatives, diagramme Mermaid, organisation, environnements et stratégie PWA ;
- docs/architecture/DATA-SECURITY-V1.md : modèle conceptuel, états, matrice des permissions, risques et contrôles ;
- docs/decisions/ADR-001-stack.md : statut PROPOSÉ, justification, coûts non confirmés, décisions requises ;
- docs/quality/TEST-PLAN.md : tests, critères d'acceptation et contrôles DEV-01 ;
- TASKS.md : actualiser uniquement DEV-00, décisions et journal selon preuves réelles.
Si des équivalents existent, préserver et compléter au lieu de dupliquer. Les documents contenant des informations métier privées restent locaux. Ne pas pousser de données sensibles au dépôt public ; documentation générique autorisée par le PO.

## 7. Conditions de clôture
Présenter en fin de mission : fichiers créés/modifiés, commandes réellement exécutées et leurs résultats, choix recommandés, points à décider (bloquants ou non), plan de DEV-01, risques et verdict technique. Si des décisions restent bloquantes, ne pas marquer DEV-00 VALIDÉ. Mettre EN REVUE seulement si les livrables sont complets. Validation PO requise avant scaffold.
Ne pas créer de package.json, application, migration, base, compte cloud, configuration de déploiement ou dépendance pendant DEV-00. Aucun push, aucun déploiement, aucun commit sans accord spécifique. Ne pas passer à DEV-01.
