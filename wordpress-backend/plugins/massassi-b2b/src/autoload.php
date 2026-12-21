<?php
/** Chargement explicite des classes (pas d'autoload Composer : le plugin n'a aucune dépendance). */
$massassi_files = [
    'Domain/Kind', 'Domain/Exceptions', 'Domain/Capabilities', 'Domain/Reference', 'Domain/Validator',
    'Domain/Redactor', 'Domain/Ports', 'Domain/CreationService', 'Domain/QuoteView', 'Domain/Events', 'Domain/ProductSpec', 'Domain/CatalogueGuard', 'Domain/CatalogueCsv', 'Domain/ReferencePrices', 'Domain/PublicText',
];
foreach ($massassi_files as $massassi_f) {
    require_once __DIR__ . '/' . $massassi_f . '.php';
}
unset($massassi_files, $massassi_f);
