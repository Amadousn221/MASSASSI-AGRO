# MASSASSI AGRO — Référentiel V5.1 (mise à jour d'architecture)

**CONFIDENTIEL — document interne. Ne pas exposer les coûts fournisseurs, marges ni règles internes aux clients.**
Version 5.1 · 19 décembre 2026 · Remplace la section « 05 / Architecture fonctionnelle » du Référentiel V5 (18/12/2026) et corrige les mentions de stack. Le reste du V5 reste en vigueur.
Statut : principe **CONFIRMÉ** par le PO le 19/12/2026 ; architecture détaillée en attente. Aucune modification de production n'a été faite.

## 1. Ce qui change

| Sujet | V5 (18/12) | V5.1 (19/12) |
|---|---|---|
| Stack | Next.js et Supabase | **Next.js (frontend) + WordPress Headless avec WooCommerce (backend)**. Supabase n'est **pas** utilisé. |
| Persistance des commandes et devis | Tables Supabase | **WordPress/WooCommerce**, durable. Le JSON local ne sert qu'aux tests. |
| Sécurité des accès | RLS Supabase | Capacités et rôles WordPress ; WordPress appelé **uniquement par le serveur Next.js** (routes « backend for frontend »), jamais par le navigateur. |
| Règles commerciales, coûts, marges | Moteurs dans l'application | Plugin `massassi-b2b` (voir ADR-002) : champs vides par défaut, coûts et marges sous capacité restreinte. |
| Stockage côté Next.js | Non défini | Interface `RecordStore` (`src/lib/massassi/store/`), implémentée en JSON pour le développement, à brancher sur l'API WordPress. |

Références : `docs/architecture/architecture-woocommerce-headless.md`, ADR-001, ADR-002, ADR-003, `docs/architecture/audit-adr-woocommerce-v5.1.md` (natif ou extension métier), `docs/architecture/gestion-regles-commerciales.md` (règles administrables), `docs/roadmap-technique-woocommerce.md` (étapes W0 à W6).
Validation PO du 19/12/2026 : phase 1 du devis et choix WordPress Headless + WooCommerce confirmés ; l'architecture détaillée reste à valider avant toute installation.

## 2. Inchangé (VALIDÉ dans le V5)

- Marge cible standard 1 000 FCFA par conditionnement ; réserve de négociation 250 FCFA ; plancher standard 750 FCFA ; exceptions stratégiques sous contrôle de la direction (autorisation, motif, périmètre, durée, trace).
- Commande directe sans devis obligatoire ; segmentation ; prix dégressifs et progression visible ; paniers mixtes sans contournement ; confidentialité des coûts.
- MASSASSI vend en son nom (pas de marketplace) ; transport organisé et payé par le client.
- Références : 100 000 F pour oignons/pommes de terre standard ; 400 000 F par camion ; exemple HORECA. Aucun seuil unique de 100 000 F pour tous les segments.
- **À configurer, jamais codés en dur** : marges par produit, paliers, seuils fruits et autres, règles des paniers mixtes. **À confirmer** : base brute ou contributive des seuils, charges réelles, taxes, arrondis.

## 3. Architecture fonctionnelle mise à jour (remplace §05 du V5)

Les noms sont des concepts, pas des migrations imposées. Montants en FCFA entiers, règles d'arrondi explicites.

| Composant V5 | Où il vit en V5.1 |
|---|---|
| PricingEngine, VolumeAggregation | Plugin WordPress `massassi-b2b`, exposé par l'API privée `massassi/v1/cart/price`. Next.js affiche le résultat et n'implémente aucune règle. |
| ProfitabilityEngine | Plugin `massassi-b2b` ; coûts datés et marges dans une table dédiée, capacité réservée à la direction et aux commerciaux autorisés. |
| CartValidationEngine | Plugin ; Next.js relaie la décision et les **motifs publics non sensibles** (« minimum non atteint », « quantité supplémentaire », « contactez-nous »). |
| RecommendationEngine | Plugin (phase 2), recalculé à chaque modification du panier et au checkout. |
| CustomerPolicyEngine | WordPress/WooCommerce : clients, contrats HORECA, objectifs, exceptions (phase P1 « Récurrence »). |
| CheckoutService | Route Next.js `/api/commandes` → commande WooCommerce « À confirmer », prix figés, sans paiement, **clé d'idempotence** (ADR-003). |
| Demande de devis | Route Next.js `/api/devis` → entité devis WooCommerce (modélisation à arbitrer, ADR-003 option 2). |
| Stockage | Interface `RecordStore` : `create(kind, record, idempotencyKey)` et `get(kind, ref)`. Adaptateurs : `json` (dev/tests), `wordpress` (à écrire). Sélection par `STORE_DRIVER`. |

**Données à couvrir** (inchangé) : produits et conditionnements ; coûts fournisseurs datés ; règles tarifaires versionnées ; groupes de volume ; politiques de marge ; profils et contrats clients ; paniers ; commandes ; instantanés de prix et de coûts ; approbations et journal d'audit ; rentabilité prévue et réelle.

## 4. Sécurité et administration (remplace le paragraphe RLS)

- Aucun coût fournisseur ni marge dans les réponses d'API publiques, le HTML, les données hydratées ni les journaux clients. Test de non-fuite obligatoire à chaque lot.
- Identifiants WordPress (URL, utilisateur technique, mot de passe d'application) **uniquement en variables d'environnement serveur**, hors dépôt.
- Accès aux devis et PDF : propriétaire du devis ou rôle WordPress autorisé ; permissions distinctes pour consultation, édition, validation et dérogation ; dérogation de marge journalisée (auteur, date, anciennes et nouvelles valeurs, motif).
- Le commercial dispose d'une réserve de négociation contrôlée ; la direction approuve les exceptions.
- Politiques configurables et historisées sans redéploiement (réglages du plugin).

## 5. Spécification « Commande directe et demande de devis » — état de mise en place

| Élément de la spécification | État au 19/12/2026 |
|---|---|
| Formulaire de devis autonome (entreprise, contact, téléphone, e-mail, activité, retrait/livraison, zone, date souhaitée, besoin hors catalogue) | Fait côté site (`/commande`) |
| « Transformer mon panier en demande de devis » sans ressaisie, panier non vidé | Fait (`/cart` → `/commande`) |
| Deux entrées « Commandez directement » / « Demandez un devis » | Fait (section « Comment commander ? ») |
| Prix et lignes figés à l'envoi, calculés par le serveur ; double envoi = une seule demande | Fait (interface de stockage + clé d'idempotence) |
| Traitement manuel de toute demande (règles non validées, hors catalogue, produit indisponible) | Fait ; aucun devis automatique |
| Stockage durable | **À faire** : adaptateur WordPress |
| PDF, back-office, versions de devis, acceptation, conversion en commande, durée de validité | **Phases 2 et 3**, après WordPress et validation des règles |

## 6. Décisions ouvertes (aucune valeur inventée)

1. Hébergement et sécurisation du WordPress (aucun WordPress MASSASSI n'existe à ce jour).
2. Modélisation du devis dans WooCommerce (commande à statuts propres ou type de contenu dédié).
3. Seuils et paliers par produit ; base brute ou contributive de la marge ; coûts fournisseurs datés ; taxes et arrondis.
4. Durée de validité du devis (24, 48 ou 72 h ; 72 h simulée, non validée) et par famille.
5. Rôles d'approbation, limites et durée des exceptions stratégiques ; conditions HORECA et fidélité.
6. Canal d'envoi des devis ; modalités de paiement et de transport ; fiscalité.
7. Contradiction publique sur les tarifs dégressifs (accueil : « dégressifs » ; FAQ : « sans palier ») à lever avant toute mise en service.
8. Origine du prix du site : CSV de cadrage + 500 FCFA, à confirmer avant tout contrôle de la marge de 1 000 F.

*Les exemples numériques du V5 sont des simulations ou références commerciales, pas des prix publiés ni des prévisions garanties.*
