<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(403);exit;}
require_once __DIR__.'/server.php';
require_once __DIR__.'/order-server.php';
try{$result=fcg_order_ledger(fcg_assistant_config(),static fn(&$s,$pruned,$temps)=>['expiredOrderReceiptsRemoved'=>$pruned,'orphanReceiptFilesRemoved'=>$temps]);echo json_encode($result,JSON_THROW_ON_ERROR).PHP_EOL;}catch(Throwable $e){fwrite(STDERR,"Order receipt cleanup failed. Check private storage configuration.\n");exit(1);}
