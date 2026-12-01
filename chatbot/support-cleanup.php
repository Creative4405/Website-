<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(403);exit;}
require_once __DIR__.'/server.php';
try{$result=fcg_support_prune(fcg_assistant_config());echo json_encode($result,JSON_THROW_ON_ERROR).PHP_EOL;}catch(Throwable $e){fwrite(STDERR,"Support attachment cleanup failed. Check private storage configuration.\n");exit(1);}
