# Livraison de la refonte MASSASSI-AGRO

Travail du 11 décembre 2026 sur la branche locale `refonte-b2b`, créée depuis `rc1-design-integration` au commit `9a5a956`. La branche précédente `design-home-v2` a été conservée. Aucun déploiement ni push effectué.

## Réalisation

- Accueil réorganisé dans l’ordre demandé, hero fixe, photo recadrée, réassurance, catalogue connecté, offre par métier, parcours en quatre étapes, engagements, CTA et FAQ.
- Albert Sans conservée. Palette verte, blanc, accent jaune et fonds naturels. Échelle typographique responsive, focus visible, réduction des animations selon les préférences système.
- Schémas SVG pour la chaîne d’approvisionnement et les profils clients. Huit illustrations produits remplacent les images grises du template. Les photos réelles restent prioritaires.
- Pied de page à quatre colonnes avec liens vers les pages fonctionnelles et les projets de textes juridiques.
- Pages professionnels, restauration, livraison, FAQ, mentions légales et cookies ajoutées. À propos, partenaires, contact, actualités, confidentialité et conditions d’utilisation réécrites.
- Préparation d’un brouillon copiable sans envoi. La fiche produit transmet le nom et la quantité au brouillon.
- Calculateur de besoin brut pour les cuisines, à partir des couverts et grammes saisis. Il ne réserve aucun produit.
- Menu mobile corrigé, compteur relié au panier professionnel, titres et boutons harmonisés sur les parcours de compte.
- Routes, API, authentification et règles commerciales conservées. Les nouvelles pages sont explicitement autorisées par le filtre de routes.

## Décisions graphiques

Le carrousel a été remplacé par un hero fixe. Le logo typographique est accompagné d’un signe végétal SVG. Les pages fournisseurs, acheteurs et restauration ont des compositions distinctes. Les actualités restent sans annonces fictives.

La restriction préexistante sur la photographie est conservée. La photo apparaît en développement local. Le build utilise une illustration agricole SVG sur ordinateur. Cette différence doit être arbitrée avant publication, avec les droits de diffusion de la photo.

## TypeScript et compilation

`tsc --noEmit` et compilation Next.js réussis. Le dernier build vérifié génère 623 pages du template, dont les routes hors périmètre restent bloquées.

## ESLint

Aucune erreur. Le contrôle global relève 25 avertissements dans le template. Le contrôle ciblé relève quatre avertissements préexistants dans ProductDetailContent, concernant des images HTML et des éléments inutilisés.

## Tests

- Cinq tests unitaires réussis, trois dans Ambaz et deux à la racine.
- Recette responsive de 20 pages sur 360, 390, 430, 768, 1024, 1280, 1440 et 1920 px.
- 34 liens vérifiés, ancres comprises.
- Parcours mobile, catégories, accordéons au clavier, copie du brouillon, quantité produit et calculateur testés.
- Aucune erreur console lors de la recette responsive.
- Test RC1 réussi aux huit largeurs, avec navigation centrée, recherche, panier et compte.
- Test production existant réussi, 48 contrôles de pages et quatre parcours de protection des fonctions commerciales.
- Smoke test réussi, notamment recherche, filtres, pagination et refus de 292 routes de démonstration.
- Test PWA réussi, fonctionnement hors connexion neutre et absence de cache des pages sensibles.

Les scénarios Supabase nécessitant une base jetable, des comptes et la MFA n’ont pas été exécutés. Aucune migration, permission ni API métier n’a été modifiée. Ces résultats ne constituent pas une certification WCAG complète.

## Performance mesurée

Simulation réseau sur un build local, viewport mobile et cache froid.

| Profil | Premier contenu | Premières cartes observées | Transfert |
| --- | --- | --- | --- |
| 4G simulée | 1,436 s | 2,724 s | 521 Ko |
| 3G simulée | 1,736 s | 4,211 s | 516 Ko |

Ces mesures concernent le hero SVG du build, pas la photo réservée au développement. Elles ne prédisent pas les performances d’un hébergement public. Le bundle hérité du template reste une piste d’optimisation.

## Informations à valider avant publication

- Identité de l’éditeur, forme juridique, siège, immatriculation, direction de publication et hébergeur.
- Coordonnées de contact, responsables des traitements, destinataires, durées de conservation et inventaire des cookies.
- Droits de la marque et de la photographie.
- Prix, disponibilité, conditionnements, minimums, frais, secteurs et créneaux de livraison.
- Modalités de paiement, réclamation et vente. Les CGV ne sont pas publiées pendant la fermeture commerciale.
- Ouverture des inscriptions et du canal de contact.

Les projets de textes juridiques ne constituent pas une validation juridique. Le site conserve son statut non indexable.

## Recette et fichiers

Les captures et les journaux sont regroupés dans le dossier `refonte-b2b` à côté de ce rapport. Les captures pleine page placent la barre mobile en bas du document pour ne pas masquer le contenu. Les captures `accueil-ecran` conservent sa position réelle.

La liste complète des fichiers modifiés est fournie dans `fichiers-modifies.txt`. Les scripts `field-browser.mjs` et `field-network.mjs` rendent les vérifications reproductibles. Ils utilisent Playwright via MASSASSI_BROWSER_ROOT et, si nécessaire, CHROMIUM_PATH.
