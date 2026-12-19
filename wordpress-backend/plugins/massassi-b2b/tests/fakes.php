<?php
declare(strict_types=1);

use Massassi\B2B\Domain\{AuditLog, IdempotencyRepository, Notifier, RecordWriter, PersistenceFailed};

/** Dépôt d'idempotence en mémoire : « INSERT » atomique simulé, comme la contrainte UNIQUE de MariaDB. */
class MemoryIdem implements IdempotencyRepository
{
    /** @var array<string,array<string,mixed>> */
    public array $rows = [];
    /** @var array<string,true> */
    public array $refs = [];
    public ?\Closure $onReserve = null;

    public function reserve(string $keyHash, string $requestHash, string $kind, string $ref): array
    {
        if ($this->onReserve) { ($this->onReserve)(); }
        if (isset($this->rows[$keyHash])) {
            $r = $this->rows[$keyHash];
            return ['outcome' => 'existing', 'ref' => $r['ref'], 'request_hash' => $r['request_hash'], 'state' => $r['state'], 'age_seconds' => time() - $r['at']];
        }
        if (isset($this->refs[$ref])) { return ['outcome' => 'ref_taken']; }
        $this->rows[$keyHash] = ['ref' => $ref, 'request_hash' => $requestHash, 'state' => 'pending', 'at' => time()];
        $this->refs[$ref] = true;
        return ['outcome' => 'reserved'];
    }
    public function complete(string $keyHash): void { $this->rows[$keyHash]['state'] = 'done'; }
    public function release(string $keyHash): void
    {
        if (($this->rows[$keyHash]['state'] ?? '') === 'pending') { unset($this->refs[$this->rows[$keyHash]['ref']], $this->rows[$keyHash]); }
    }
}

class MemoryWriter implements RecordWriter
{
    /** @var array<string,array<mixed>> */
    public array $records = [];
    public bool $fail = false;
    public ?\Closure $during = null;
    public function write(string $kind, string $ref, array $payload): void
    {
        if ($this->during) { ($this->during)(); }
        if ($this->fail) { throw new PersistenceFailed('boom'); }
        $this->records["$kind:$ref"] = $payload;
    }
    public function exists(string $kind, string $ref): bool { return isset($this->records["$kind:$ref"]); }
}

class MemoryAudit implements AuditLog
{
    /** @var list<array<string,mixed>> */
    public array $events = [];
    public function record(string $action, string $kind, string $ref, int $actor, string $result): void
    {
        $this->events[] = compact('action', 'kind', 'ref', 'actor', 'result');
    }
}

class MemoryNotifier implements Notifier
{
    public int $sent = 0;
    public bool $throw = false;
    public function created(string $kind, string $ref): bool
    {
        if ($this->throw) { throw new \RuntimeException('smtp'); }
        $this->sent++;
        return true;
    }
}

/** Dépôt à fichier verrouillé (flock) : sert aux tests multi-processus. Même contrat atomique. */
class FileIdem implements IdempotencyRepository
{
    public function __construct(private string $file) {}
    private function withLock(callable $fn): mixed
    {
        $h = fopen($this->file, 'c+'); flock($h, LOCK_EX);
        $raw = stream_get_contents($h); $data = $raw ? json_decode($raw, true) : ['rows' => [], 'refs' => []];
        $res = $fn($data);
        ftruncate($h, 0); rewind($h); fwrite($h, json_encode($data)); fflush($h); flock($h, LOCK_UN); fclose($h);
        return $res;
    }
    public function reserve(string $keyHash, string $requestHash, string $kind, string $ref): array
    {
        return $this->withLock(function (&$d) use ($keyHash, $requestHash, $ref) {
            if (isset($d['rows'][$keyHash])) {
                $r = $d['rows'][$keyHash];
                return ['outcome' => 'existing', 'ref' => $r['ref'], 'request_hash' => $r['request_hash'], 'state' => $r['state'], 'age_seconds' => time() - $r['at']];
            }
            if (isset($d['refs'][$ref])) { return ['outcome' => 'ref_taken']; }
            $d['rows'][$keyHash] = ['ref' => $ref, 'request_hash' => $requestHash, 'state' => 'pending', 'at' => time()];
            $d['refs'][$ref] = 1;
            return ['outcome' => 'reserved'];
        });
    }
    public function complete(string $keyHash): void { $this->withLock(function (&$d) use ($keyHash) { $d['rows'][$keyHash]['state'] = 'done'; }); }
    public function release(string $keyHash): void
    {
        $this->withLock(function (&$d) use ($keyHash) {
            if (($d['rows'][$keyHash]['state'] ?? '') === 'pending') { unset($d['refs'][$d['rows'][$keyHash]['ref']], $d['rows'][$keyHash]); }
        });
    }
}

/** Écrivain à fichiers : une écriture par référence ; compte les écritures réelles. */
class FileWriter implements RecordWriter
{
    public function __construct(private string $dir) {}
    public function write(string $kind, string $ref, array $payload): void
    {
        usleep(random_int(1000, 20000)); // élargit la fenêtre de course
        file_put_contents($this->dir . "/$kind-$ref.json", json_encode($payload), LOCK_EX);
    }
    public function exists(string $kind, string $ref): bool { return is_file($this->dir . "/$kind-$ref.json"); }
}

function sample_order(array $over = []): array
{
    return array_replace_recursive([
        'customer' => ['firstName' => 'Awa', 'lastName' => 'Test', 'company' => 'Resto Test', 'phone' => '+221 77 000 00 00', 'email' => 'awa@example.test', 'profile' => 'restaurant'],
        'fulfilment' => 'retrait', 'deliveryPlace' => '', 'notes' => 'Test', 'couponCode' => '', 'termsAccepted' => true,
        'lines' => [
            ['variantId' => 'v1', 'sku' => 'S-1', 'name' => 'Tomate', 'pack' => 'Caisse 5 kg', 'unitPrice' => 3500, 'qty' => 2, 'lineTotal' => 7000],
            ['variantId' => 'v2', 'sku' => 'S-2', 'name' => 'Oignon', 'pack' => 'Sac 25 kg', 'unitPrice' => 9000, 'qty' => 1, 'lineTotal' => 9000],
        ],
        'subtotalFcfa' => 16000,
    ], $over);
}

function sample_quote(array $over = []): array
{
    return array_replace_recursive([
        'source' => 'panier',
        'customer' => ['name' => 'Moussa Test', 'company' => '', 'phone' => '770000000', 'email' => '', 'profile' => 'revendeur'],
        'need' => 'Approvisionnement hebdomadaire', 'fulfilment' => 'transport', 'deliveryPlace' => 'Dakar, Médina',
        'desiredDate' => '2027-01-15', 'offCatalogNeed' => '', 'message' => '', 'orderNote' => '', 'couponCode' => '',
        'manualReview' => ['regles_commerciales_non_validees'],
        'lines' => [['variantId' => 'v1', 'sku' => 'S-1', 'name' => 'Tomate', 'pack' => 'Caisse 5 kg', 'unitPrice' => 3500, 'qty' => 10, 'lineTotal' => 35000]],
        'indicativeTotalFcfa' => 35000,
    ], $over);
}
