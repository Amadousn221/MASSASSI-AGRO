<?php
// Processus de test de concurrence : php worker.php <dossier> <clé> ; imprime le résultat JSON.
declare(strict_types=1);
require __DIR__ . '/../src/autoload.php';
require __DIR__ . '/fakes.php';

use Massassi\B2B\Domain\{CreationService, Kind};

[$_, $dir, $key] = $argv;
$svc = new CreationService(new FileIdem("$dir/idem.json"), new FileWriter($dir), new MemoryAudit(), new MemoryNotifier());
try {
    $r = $svc->create(Kind::ORDER, $key, sample_order(), 7);
    echo json_encode(['ok' => true] + $r);
} catch (Throwable $e) {
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
