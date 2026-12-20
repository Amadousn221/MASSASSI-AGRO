<?php
declare(strict_types=1);

namespace Massassi\B2B\Domain;

interface CatalogueLookup
{
    /** @return null|array{published:bool,name:string,values:array<string,mixed>} */
    public function findByCode(string $code): ?array;
}

/**
 * Contrôle serveur des lignes qui référencent le catalogue WordPress (champ « catalogCode »).
 * Le frontend n'est jamais cru : prix, statut, minimum et conditionnement sont relus dans la fiche WordPress.
 *
 *  - commande : uniquement « commande directe », publié, prix > 0, conditionnement valide, quantité ≥ minimum,
 *    prix unitaire envoyé = prix de la fiche (WordPress décide)
 *  - devis    : tout produit publié du catalogue ; « prix sur demande » est le parcours naturel
 *  - lignes sans catalogCode : règles existantes inchangées, sauf si l'option « code catalogue obligatoire » est active
 */
final class CatalogueGuard
{
    public function __construct(private CatalogueLookup $lookup, private bool $requireCode = false)
    {
    }

    /** @param list<array<string,mixed>> $lines lignes déjà validées par Validator @throws ValidationException */
    public function check(string $kind, array $lines): void
    {
        $e = [];
        foreach ($lines as $i => $l) {
            $p = "lines.$i.catalogCode";
            $code = (string) ($l['catalogCode'] ?? '');
            if ($code === '') {
                if ($this->requireCode && $kind === Kind::ORDER) { $e[$p] = 'catalog_code_required'; }
                continue;
            }
            $prod = $this->lookup->findByCode($code);
            if ($prod === null) { $e[$p] = 'catalog_unknown'; continue; }
            $o = ProductSpec::orderability($prod['values'], $prod['published']);
            if ($kind === Kind::QUOTE) {
                if (!$prod['published']) { $e[$p] = 'catalog_not_published'; }
                continue;
            }
            // Commande
            if ($o['route'] === 'none') { $e[$p] = 'catalog_' . $o['reason']; continue; }
            if ($o['route'] === 'quote') { $e[$p] = 'catalog_quote_only'; continue; }
            $v = array_replace(ProductSpec::defaults(), $prod['values']);
            if (($l['unitPrice'] ?? null) !== $v['sale_price_fcfa']) { $e["lines.$i.unitPrice"] = 'catalog_price_mismatch'; }
            if (($l['qty'] ?? 0) < (int) $v['min_order_qty']) { $e["lines.$i.qty"] = 'catalog_below_minimum'; }
        }
        if ($e) {
            throw new ValidationException($e);
        }
    }
}
