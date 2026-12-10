# DEV-03 — Habilitations internes (candidat)
Statut : contrôles candidats validés par CI 48507410322 ; intégration sur dev-03-local, nouvelle CI requise. Aucun espace back-office opérationnel. Pas de compte réel ni modification distante.

Les rôles operations, finance et admin sont indépendants : aucun héritage implicite. Le rôle admin ne suffit pas pour finance ou operations. Le profil doit être actif et le rôle actif. Une vue public.staff_access security_invoker ne révèle que le rôle du demandeur ; la table private.staff_roles reste non exposée et son schéma sans USAGE pour les utilisateurs. RLS restrictive impose aal2, et une politique permissive vérifie auth.uid et profil actif. Aucun SECURITY DEFINER, service_role ou rôle auto-attribué par métadonnées.

GET /api/staff/access?area=admin|operations|finance : sonde d'autorisation uniquement ; getUser serveur et lecture RLS à chaque requête, no-store, refus par défaut, aucun retour de données métier. Le flux client /login reste inchangé, un personnel sans entreprise reste refusé par le formulaire ; les tests utilisent le SDK SSR avec un compte fictif et enrôlement TOTP dans le runner, pas un JWT forgé. Le paramétrage TOTP activé est local seulement. Aucun écran d'enrôlement, vérification MFA ou récupération n'est encore livré pour les utilisateurs. La sonde n'est pas une preuve d'aptitude à réaliser des opérations sensibles.

Tests : anon, client et staff AAL1 refusés ; personnel AAL2 autorisé pour son rôle uniquement ; client AAL2 sans rôle refusé ; écriture/lecture privée refusées ; refresh explicite, révocation de rôle et profil désactivé ; logout. Conserver les tests RLS clients et Chromium. Vérifier advisors. Aucun test ne doit envoyer de secret, code TOTP ou session dans les logs.

Sources : https://supabase.com/docs/guides/auth/auth-mfa ; https://supabase.com/docs/guides/database/postgres/row-level-security. Changelog Markdown inaccessible ; ne pas changer les versions déjà verrouillées.

Migration générée par CLI : 20261210084416_staff_access.sql. Les contrôles STAFF01–04 ont passé la recette. L'interface de connexion personnel reste à développer ; aucune opération métier autorisée.

## Parcours personnel local
URL /login?espace=personnel. Réutilisation de LoginPageContent et des classes du formulaire Ambaz pour les deux étapes ; aucun nouveau composant visuel. GET/POST/DELETE /api/staff/session, origin vérifié pour mutations, no-store et cookies serveur. Compte actif et un seul facteur TOTP déjà vérifié requis ; aucun secret d'enrôlement renvoyé. AAL1 renvoie seulement mfa_required, sans rôle ; AAL2 exige ensuite une habilitation active sous RLS. Les clients ne peuvent pas devenir personnel par MFA. L'enrôlement initial et récupération sont hors périmètre, à organiser avec une procédure contrôlée avant pilote. Le personnel ne dispose encore d'aucune action métier. Nouvelle recette Chromium STAFF05 en cours, sans enregistrer les secrets ni les codes.
