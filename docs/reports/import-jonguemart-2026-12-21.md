# Import du catalogue Jongué Mart dans WooCommerce — 21/12/2026

Source : `import/jonguemart-catalogue-complet.csv` (le fichier `-corrige` cité dans la demande n'existe pas dans le dossier ; 403 lignes, 14 catégories, 403 références uniques).

## Résultat
| Élément | Valeur |
|---|---|
| Produits créés | 379 (codes MA-C-079 à MA-C-457, publiés, visibilité WooCommerce « masqué », SKU = code MASSASSI) |
| Fiches existantes rapprochées et complétées | 24 (par nom exact : Aubergine, Carotte, Céleri, Chou-fleur, Citron vert, Concombre, Courgette, Haricot vert/blanc, Manioc, Navet, Oignon vert, Patate douce, Poivrons x3, Tomate fraîche, Raisin sec, Feuilles de laurier, Gingembre/Piment/Gombo en poudre, Nadio, Persil chinois). Catégories, textes, images et statut de publication conservés. |
| Total produits WordPress | 457 (78 + 379) |
| Catégories créées | 13 (Charcuterie, Épicerie, Fruits de mer, Légumes frais, Légumes secs, Packs ravitaillement, Plats préparés, Poissons, Produits ethniques, Produits halieutiques, Viandes d'agneau, Viandes de veau, Volailles) |
| Catégorie réutilisée | « Épices » → « Épices et poudres » (existante, sous Aromates) |
| Prix | 403 prix de vente provisoires (champ `sale_price_fcfa`), tous > 0. 214 au kg, 8 à la botte, 181 sans unité renseignée dans la source (aucune unité inventée). |
| Anomalies d'import | 0 erreur. 55 noms en doublon dans la source ont reçu leur différence de format entre parenthèses (ex. « Cornichon en pot (grand format) »). |
| Idempotence | Clé `_massassi_source_ref`. Relance à blanc : 0 création, 403 mises à jour. |

Sauvegardes : `backups-massassi/avant-import-jonguemart/` (db.sql, produits-avant.csv, plugin avant ajout du prix provisoire).

## Images : aucune importée
Les mentions légales de Jongué Mart (raison sociale Initiatives, Sangalkam) protègent le nom, le logo, les textes et les photographies et interdisent toute reproduction sans autorisation écrite. Aucune image n'a donc été téléchargée dans la médiathèque. 319 références ont une URL d'image source (conservée en métadonnée privée `_massassi_source_image`), 84 n'en ont pas. Les 43 visuels MASSASSI déjà importés sont conservés. Il faut soit une autorisation écrite de Jongué Mart, soit des visuels propres, pour les 360 fiches restantes. Les images de catégories ne sont pas créées pour la même raison.

## Métadonnées privées par fiche
`_massassi_source_ref`, `_massassi_source_url`, `_massassi_source_image`, `_massassi_source_category`, `_massassi_import_batch` (JM-20261221), `survey_source`, `survey_date`, `to_verify` (« prix provisoire à valider »). Aucune n'est exposée par l'API publique.

## Règle commerciale
Les prix sont provisoires. Aucun minimum de commande ni conditionnement n'est défini : le plugin garde donc ces fiches en « prix sur demande » (non achetables en direct, devis uniquement) tant qu'ils ne sont pas renseignés dans l'administration. Le prix saisi est exposé via `listPrice` (information, jamais achetable). Le stock n'est pas renseigné.

## Points ouverts
- Raccordement panier/commande des produits WordPress (le chiffrage serveur ne connaît pas les codes WordPress).
- Droits d'usage des images et des noms de produits ; adéquation de l'offre (poissons, viandes, charcuterie) avec l'activité de MASSASSI-AGRO.
