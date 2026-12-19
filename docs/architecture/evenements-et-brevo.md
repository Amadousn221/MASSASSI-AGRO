# Événements métier et intégration Brevo (W4.1, W4.2, W4.3)

Date : 19/12/2026 · Décision du PO : MASSASSI-AGRO utilise **Brevo** pour les e-mails transactionnels, le CRM commercial et le marketing. **Brevo n'est pas activé** : cette page décrit ce qui est préparé et ce qui reste à faire.

## 1. Trois systèmes complémentaires

| Système | Rôle | Ne fait pas |
|---|---|---|
| **Next.js (Vercel)** | interface publique, parcours client, relais serveur | ne décide jamais d'un prix définitif, ne stocke rien durablement |
| **WordPress + WooCommerce** | gestion opérationnelle, **source de vérité métier** (commandes, devis, règles, prix) | pas de CRM maison, pas de campagnes |
| **Brevo** | notifications, contacts, CRM (entreprises, opportunités, pipeline), marketing | ne détient aucune règle de prix ; ne reçoit aucun coût ni marge |

**Pas de CRM personnalisé dans WordPress.** WordPress enregistre l'action et publie un événement ; Brevo en tire notifications et fiches CRM.

## 2. Chaîne d'un événement

```
formulaire -> route Next.js (validation serveur) -> WordPress (enregistrement idempotent, référence)
                                                         |  succès seulement
                                                         v
                         Next.js : publishEvent()   +   WordPress : action massassi_b2b_event
                                      |                              |
                          (aucun gestionnaire actif)       (aucun abonné installé)
                                      v                              v
                              [W4.1] connecteur Brevo avec boîte d'envoi durable
```

- **Jamais avant l'enregistrement, jamais si l'enregistrement a échoué.**
- **Cible W4.1** : la boîte d'envoi vit **côté WordPress** (table + Action Scheduler : persistance, reprises, déduplication durable). Next.js sur Vercel n'a pas de mémoire durable ; son répartiteur (`src/lib/massassi/events/dispatcher.ts`) borne les nouvelles tentatives et déduplique dans le processus, et définit le contrat (`DeliveryLog`) que la boîte d'envoi WordPress implémentera.
- **Identifiant d'événement** déterministe `type:référence` (ex. `quote.requested:D-261219-AB12CD`) = clé de déduplication : le même événement ne produit jamais deux envois.
- **Un échec d'envoi ne fait jamais échouer l'action du client** (déjà enregistrée) ; il est consigné **sans donnée personnelle** et repris.

## 3. Recensement des événements

Source : `src/lib/massassi/events/catalog.ts` (testé). Chaque action pertinente prévoit une notification interne **et** une confirmation client.

| Événement | État | Interne | Client | CRM | Marketing | Note |
|---|---|---|---|---|---|---|
| `order.received` | **câblé** (WordPress + Next.js) | oui | oui (si e-mail saisi) | oui | non | `/checkout` |
| `quote.requested` | **câblé** | oui | oui (si e-mail saisi) | oui, crée une opportunité | non | `/commande` |
| `booking.requested` | aucun parcours | oui | oui | oui | non | rien à brancher |
| `contact.submitted` | aucun formulaire | oui | oui | oui | non | à créer avec enregistrement WordPress |
| `client.requested` | aucun formulaire | oui | oui | oui | non | passe par le devis |
| `newsletter.subscribed` | formulaire simulé (mailto) | non | double confirmation | oui | **consentement explicite requis** | W4.3 |
| `account.created` | décoratif | non | oui | oui | non | décision « compte client » |
| `order.status_changed` | côté WordPress | non | oui | oui | non | hook de statut WooCommerce |
| `quote.status_changed` | côté WordPress | non | oui | oui | non | phase 2 du devis |

## 4. Ce qui est livré en W4 (préparation, rien d'actif)

- **WordPress (plugin 0.1.2)** : `Domain\Events` + `Wp\EventPublisher` publient `do_action('massassi_b2b_event', …)` après chaque création réussie. Charge utile **sans donnée personnelle** (`id`, `type`, `kind`, `ref`, `occurredAt`) ; un abonné relit l'enregistrement par la référence. Un abonné qui échoue ne casse pas la création. Aucun abonné n'est installé.
- **Next.js** : `events/` (types, catalogue, répartiteur avec nouvelles tentatives, déduplication, échec isolé), `brevo/config.ts` (lecture de la configuration, **inactif par défaut**), `brevo/notifications.ts` (table événement → gabarit, planification testée sans réseau).
- **Aucune clé API, aucun identifiant de gabarit, aucune règle commerciale inventés.**

### Variables d'environnement prévues (serveur uniquement, jamais `NEXT_PUBLIC_`)
`BREVO_ENABLED`, `BREVO_PRODUCTION_GO`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `BREVO_INTERNAL_TO`, et un identifiant numérique par gabarit : `BREVO_TEMPLATE_<NOM>` (12 noms listés dans `brevo/config.ts`). Une notification dont le gabarit n'est pas fourni est **ignorée et journalisée**, jamais envoyée sous une forme improvisée. Le même double garde-fou que WordPress s'applique : `BREVO_ENABLED=1`, et en production Vercel `BREVO_PRODUCTION_GO=1`.

## 5. Chantiers

### W4.1 — Brevo transactionnel
API Brevo (envoi par gabarit) ; gabarits fournis par le PO ; notification interne et confirmation client ; **boîte d'envoi WordPress** (table, Action Scheduler, reprises à intervalles croissants, plafond puis « échec définitif » visible dans l'administration) ; suivi des envois (statut par événement et par canal, sans contenu personnel dans les journaux) ; déduplication durable.
Prérequis PO : compte Brevo, expéditeur et domaine d'envoi authentifiés (SPF, DKIM), liste des destinataires internes, gabarits validés, texte de la mention « prix indicatifs ».

### W4.2 — Brevo CRM
Synchronisation des contacts et **entreprises** depuis les commandes et devis (clé : e-mail, sinon téléphone) ; segmentation B2B (profil : grossiste, restaurant, hôtel…) ; **opportunité** créée à chaque devis dans un pipeline ; attribution et relances commerciales côté Brevo. Aucune donnée de coût ou de marge ne part vers Brevo.
Prérequis PO : pipeline et étapes, règles d'attribution, délais de relance, durée de conservation des données (RGPD / loi sénégalaise sur les données personnelles).

### W4.3 — Brevo marketing
Newsletter avec **double confirmation** ; **consentement marketing explicite**, horodaté et conservé, distinct de la commande (une commande n'inscrit jamais à la newsletter) ; « prix de la semaine », « nouveaux arrivages » ; campagnes segmentées ; fidélisation. Désinscription en un clic.
Prérequis PO : politique de confidentialité, mentions de consentement, calendrier éditorial, règles de fidélisation.

## 6. Garde-fous
- Aucun coût, marge, fournisseur ni palier non validé ne figure dans un événement ni un gabarit ; les prix sont présentés comme **indicatifs** tant que W5 n'est pas validé.
- Aucune donnée personnelle dans les journaux, les identifiants d'événement ou les erreurs.
- Pas d'envoi marketing sans consentement explicite enregistré.
- Pas d'activation en production sans GO distinct du PO.
