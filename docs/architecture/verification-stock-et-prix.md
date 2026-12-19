# Vérifications avant activation : stock WooCommerce et prix CSV +500 F

Version 1.0 · 19/12/2026 · Statut : protocole **à exécuter** après le constat W1b (rien n'a été testé sur WordPress). Les comportements de WooCommerce ci-dessous sont des **hypothèses à vérifier** sur la version réellement installée sur Hostinger.

## 1. Stock : vérifier réservation et décrémentation avant de les activer (orientation 3)

Règle : la gestion du stock WooCommerce reste **désactivée** (produit par produit et globalement) tant que les 8 scénarios ci-dessous ne sont pas tranchés sur des commandes `TEST-`, sur staging si disponible.

| # | Scénario (commande de test) | Hypothèse à vérifier | Résultat attendu pour MASSASSI |
|---|---|---|---|
| S1 | Création d'une commande au statut personnalisé « À confirmer » | Le stock n'est **pas** décrémenté | Stock inchangé |
| S2 | Passage « À confirmer » → « En cours » (ou équivalent validé) | La décrémentation se fait à ce moment, une seule fois | −quantité, une fois |
| S3 | Passage « En cours » → « Annulée » | Le stock est restitué | +quantité |
| S4 | Rejeu de la même création (même clé d'idempotence) | Aucune seconde commande ni second décrément | 1 commande, 1 décrément |
| S5 | Deux commandes simultanées sur le dernier stock | Pas de stock négatif ; règle de refus ou de survente à décider | À trancher par le PO |
| S6 | Conditionnements différents (variations) d'un même produit | Le stock se gère par variation, pas par produit parent | Cohérence kg / caisses à définir |
| S7 | Statut personnalisé avec stockage haute performance des commandes (HPOS) | Le statut est enregistré, filtrable, survit à une mise à jour de WooCommerce | Statut conservé |
| S8 | Mise à jour mineure de WooCommerce sur staging | Les statuts et la décrémentation restent identiques | Aucune régression |

**Questions métier avant activation (PO)** : le stock des produits frais est-il suivi dans WooCommerce, ou la disponibilité reste-t-elle une décision humaine à la confirmation ? Unité de stock (kg, caisse, sac) ? Réservation à la demande de devis souhaitée ou non ? Tant que ce n'est pas tranché : **aucune réservation, aucun décrément automatique**.

## 2. Prix du catalogue : le CSV +500 F n'est pas validé (orientation 6)

Constats (sources lues le 19/12/2026) :

- Les 26 variantes du site sont égales au prix du CSV `13-catalogue-indicatif.csv` **+ 500 F exactement** (26/26).
- Le CSV est celui de l'affiche du 7 au 13/12/2026 : sa **validité est déjà expirée**.
- Les SKU diffèrent (CSV `MA-001`, site `MA-01-1`) : correspondance à établir, non automatique.
- **L'origine du +500 F n'est documentée nulle part** (marge ? transport ? arrondi ?). Le dernier commit touchant `products.json` ne l'explique pas.

Conséquences : les prix du site ne sont **ni validés ni invalidés** ; la marge cible V5 (1 000 F) n'est pas vérifiable sans coût fournisseur daté ; **aucun prix n'est importé dans WooCommerce** tant que le PO n'a pas confirmé l'origine, la période de validité et la table de correspondance SKU. Les tests W2 utilisent des produits synthétiques.

À demander au PO : l'origine du +500 F, le prix de référence en vigueur, la correspondance des SKU, la date de validité.

## 3. Tarifs dégressifs (orientation 7)

Le moteur prévoit les paliers, mais : interrupteur global **désactivé** et indicateur `actif` par palier **désactivé** par défaut ; aucun seuil ni pourcentage saisi ; un palier ne s'applique que s'il est actif **et** publié après simulation. Textes publics prudents (« conditions étudiées selon vos volumes, sur devis ») tant qu'aucun seuil n'est configuré.
