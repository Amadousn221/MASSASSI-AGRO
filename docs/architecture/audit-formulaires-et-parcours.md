# Audit des pages, formulaires et parcours clients (W4)

Date : 19/12/2026 · Périmètre : application Next.js `ambaz-nextjs-v2-[Updated]` · Méthode : lecture du code (gestionnaires de soumission, appels réseau), pas de supposition.
Classement : **FONCTIONNEL** (enregistre réellement) · **INCOMPLET** (fonctionne en partie) · **SIMULÉ** (retour de confirmation sans enregistrement) · **DÉCORATIF** (aucune action).

## 1. Pages MASSASSI-AGRO (site public)

| Page | Rôle | Formulaire |
|---|---|---|
| `/`, `/accueil-officielle` | accueil (route de recette officielle) | newsletter (voir §2) |
| `/shop`, `/products/[slug]` | catalogue, fiche produit, ajout au panier | aucun |
| `/cart` | panier, vérification serveur (`/api/panier`), « Transformer en devis » | aucun |
| `/checkout` | commande « À confirmer » | **commande** |
| `/commande` | demande de devis | **devis** |
| `/commandes-livraisons`, `/engagements`, `/nos-clients`, `/solutions`, `/solutions/fournisseurs`, `/pages/faq`, `/pages/about-2` | pages d'information | aucun |
| `/devenir-client` | page d'information (liens vers le catalogue) | **aucun** |
| `/pages/contact` | affiche l'adresse e-mail et les liens | **aucun** |
| `/login`, `/register`, `/reset-password` | pages d'authentification | décoratifs |

Les autres dossiers (`boutique-fashion`, `car-accessories`, `grocery`, `megastore`, `home/*`, `en/…`, etc.) appartiennent au thème Ambaz d'origine : démos hors parcours MASSASSI-AGRO, non audités un à un (voir §4).

## 2. Formulaires : état réel

| Formulaire | Fichier | Cible | État |
|---|---|---|---|
| Commande | `features/checkout/components/CheckoutPageContent.tsx` | `POST /api/commandes` | **FONCTIONNEL** (validation serveur, prix du catalogue serveur, idempotence, anti-robot, limiteur). Raccordé à WordPress en W4. |
| Demande de devis | `features/home/massassi/QuoteForm.tsx` | `POST /api/devis` | **FONCTIONNEL** (idem). Raccordé à WordPress en W4. |
| Newsletter (accueil) | `app/accueil-officielle/NewsletterForm.tsx` | ouvre le client de messagerie (`mailto:`) | **SIMULÉ** : aucun enregistrement, aucun consentement conservé. À remplacer en W4.3 (double confirmation Brevo). |
| Newsletter pied de page | `components/layout/Footer/FooterNewsletter.tsx` | rien (vide le champ) | **DÉCORATIF**, texte anglais du thème. |
| Fenêtre newsletter | `components/shared/NewsletterPopup.tsx` | affiche un succès après un délai | **SIMULÉ**, texte anglais. À ne pas activer sur le site MASSASSI tant que W4.3 n'existe pas. |
| Connexion / Inscription / Mot de passe | `features/auth/components/*` | `onSubmit={e => e.preventDefault()}` | **DÉCORATIFS** : aucune authentification, aucun compte. Liés depuis l'en-tête. À traiter par une décision « compte client » (hors W4). |
| Contact (thèmes) | `app/<thème>/contact/page.tsx` | non branchés | **DÉCORATIFS**, hors parcours MASSASSI. |
| Recherche | `SearchBar.tsx`, `MassassiHeaderActions.tsx` | `/api/search` ou navigation | fonctionnel (lecture seule). |

## 3. Parcours inexistants (recensés pour les événements)

- **Réservation** : aucun parcours.
- **Contact** : pas de formulaire ; l'adresse e-mail est affichée.
- **Devenir client** : pas de formulaire ; la demande passe par le devis.
- **Création de compte** : décorative.

Ces parcours ne sont **pas** inventés en W4. Chacun aura besoin, le moment venu, d'un enregistrement côté WordPress avant tout envoi d'e-mail (principe : l'e-mail n'est jamais la seule trace).

## 4. Écarts constatés et traités

1. **Contrat des profils** : le site propose `grossiste`, `restaurant`, `hotel`, `autre`, l'API WordPress n'acceptait que `restaurant`, `revendeur`, `collectivite`, `autre` → une commande d'un hôtel aurait été refusée (422). Corrigé dans le plugin 0.1.2 (valeurs du site ajoutées, anciennes conservées) et couvert par un test.
2. **Commande sans clé d'idempotence** : le formulaire de commande n'en envoyait pas (le devis oui). Ajoutée côté formulaire et route ; un rejeu renvoie 200 avec la référence d'origine.
3. **Repli silencieux** : l'ancienne route validait la demande si l'e-mail partait même quand l'écriture échouait. En mode `wordpress`, plus aucun repli (ni JSON, ni e-mail) : erreur explicite 502/503, rien n'est affirmé enregistré.
4. **Pages du thème d'origine** : à masquer ou supprimer avant toute mise en production (hors périmètre W4, à décider).
5. **Texte anglais résiduel** dans la newsletter du pied de page et la fenêtre newsletter (thème).

## 5. Conclusion

Deux formulaires réels (commande, devis), raccordés. Tous les autres points de capture (newsletter, compte, contact, demande de compte client) sont soit simulés soit inexistants : ils ne déclencheront aucun événement tant que leur parcours n'est pas construit et validé.
