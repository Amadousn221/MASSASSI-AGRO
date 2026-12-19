# API privée `massassi/v1` (plugin `massassi-b2b` 0.1.0)

Statut : **développée en local, non installée** (19/12/2026). Appelée uniquement par les routes serveur de Next.js (Vercel), jamais par le navigateur.

## Authentification et droits
- HTTP Basic avec **mot de passe d'application** du compte `massassi-tech` (rôle `massassi_api`), HTTPS obligatoire. Le mu-plugin `massassi-hardening` refuse toute requête REST non authentifiée.
- Capacités du compte technique : `massassi_create_order`, `massassi_create_quote`, `massassi_read_record`, `read`. Rien d'autre (pas de liste, modification, suppression, clients, audit, réglages). Refus par défaut ; l'administrateur seul gère les devis et le journal.

## Routes
| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | version du plugin et de WooCommerce ; `rules.configured=false`, `tiers.enabled=false` |
| POST | `/orders` | crée une commande WooCommerce au statut **À confirmer** (`wc-a-confirmer`) |
| POST | `/quotes` | crée une demande de devis (type de contenu `massassi_quote`, statut `demande_recue`) |
| GET | `/orders/{ref}`, `/quotes/{ref}` | vue publique (liste blanche) |

`/rules` et `/cart/price` (W5) n'existent pas encore : aucune règle commerciale n'est exécutée.

## Création
En-tête obligatoire `Idempotency-Key` (16 à 64 caractères, lettres, chiffres, tirets). Corps JSON ≤ 64 Ko.
- Le **serveur** fixe la référence (`C-AAMMJJ-XXXXXX` / `D-…`), le statut et les horodatages ; ce que le client envoie à ce sujet est ignoré. **Next.js doit utiliser la référence renvoyée.**
- Même clé + même contenu → **200** `replayed:true`, même référence, rien d'écrit. Même clé + autre contenu → **409**. Première requête encore en cours → **409** (`massassi_in_progress`, réessayer). Entrée invalide → **422** avec la liste des champs. Trop gros → 413. Écriture impossible → 503 (rien conservé).
- Succès → **201** `{ ref, status, replayed:false, notified }`.
- Toute clé évoquant coût, marge, fournisseur ou prix d'achat, à n'importe quelle profondeur, est **refusée**.

### Commande (`POST /orders`)
`customer{firstName,lastName,company,phone,email,profile}`, `fulfilment` (`retrait`|`transport`|``), `deliveryPlace` (obligatoire si transport), `notes`, `couponCode`, `termsAccepted:true`, `lines[{variantId,sku,name,pack,unitPrice,qty,lineTotal}]`, `subtotalFcfa`. Contrôles : entiers, `qty × unitPrice = lineTotal`, somme = `subtotalFcfa`, ≤ 100 lignes, pas de ligne en double.
Écart avec l'enregistrement actuel de Next.js : pas de `ref`, `status`, `createdAt`, `termsAcceptedAt` (fournis par le serveur) ; `termsAccepted` booléen à la place. À traiter dans l'adaptateur W4.

### Devis (`POST /quotes`)
`source`, `customer{name,company,phone,email,profile}`, `need`, `fulfilment`, `deliveryPlace`, `desiredDate` (AAAA-MM-JJ), `offCatalogNeed`, `message`, `orderNote`, `couponCode`, `manualReview[]`, `lines[]`, `indicativeTotalFcfa`. Au moins une ligne ou un besoin exprimé.

## Prix : statut transitoire
Aucune règle commerciale n'est validée et le catalogue WooCommerce n'est pas importé. Les prix reçus sont des **prix catalogue figés par le frontend**, enregistrés tels quels et marqués `priceStatus: a_verifier` ; l'équipe confirme avant tout engagement. À remplacer en W5 par `cart/price` calculé en PHP (décision PO : PHP seule autorité). Les lignes de commande sont des lignes libres **sans produit lié** : aucune réduction de stock possible.

## Stockage
- Commande : `WC_Order` (HPOS), devise XOF, statut `a-confirmer`, métadonnées privées `_massassi_ref`, `_massassi_payload`.
- Devis : type de contenu `massassi_quote` (non public, hors REST native), métadonnées privées.
- Tables : `{prefix}massassi_idempotency` (clé primaire = clé hachée, unicité de la référence) et `{prefix}massassi_audit` (acteur, action, référence, résultat ; **aucune donnée personnelle ni adresse IP**).
- Notifications : e-mail interne, destinataires dans l'option `massassi_notify_to` (vide par défaut = aucun e-mail), sans donnée personnelle dans le message.

## Réponse publique (GET)
Liste blanche : `ref, kind, status, createdAt, lines[name,pack,qty,unitPrice,lineTotal], totalFcfa, priceStatus`. Jamais de coordonnées, notes, SKU, motifs de revue, coût ou marge.
