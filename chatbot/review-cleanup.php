<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(403); header('Cache-Control: no-store'); exit; }
require_once __DIR__ . '/server.php';
require_once __DIR__ . '/review-server.php';
try {
    $result = fcg_review_ledger(fcg_assistant_config(), static fn(&$state, $pruned, $temps)=>['expiredReviewReceiptsRemoved'=>$pruned,'orphanReceiptFilesRemoved'=>$temps]);
    echo json_encode($result, JSON_THROW_ON_ERROR) . PHP_EOL;
} catch (Throwable $error) {
    fwrite(STDERR, "Review receipt cleanup failed. Check private storage configuration.\n");
    exit(1);
}
