<?php
declare(strict_types=1);
require_once __DIR__ . '/server.php';
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

function reply(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if (!in_array($method, ['GET','POST'], true)) { header('Allow: GET, POST'); reply(405, ['error'=>'Method not allowed.']); }
    $local = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1','::1'], true);
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    if (!$secure && !$local) reply(400, ['error'=>'HTTPS is required.']);
    if (isset($_SERVER['HTTP_ORIGIN'])) {
        $origin = parse_url($_SERVER['HTTP_ORIGIN']);
        $expected = ($secure ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? '');
        if (!$origin || !hash_equals($expected, rtrim($_SERVER['HTTP_ORIGIN'], '/'))) reply(403, ['error'=>'Request origin rejected.']);
    }
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') reply(403, ['error'=>'Request origin rejected.']);
    $config = fcg_assistant_config();
    $multipart=stripos($_SERVER['CONTENT_TYPE']??'','multipart/form-data')===0;
    $bodyLimit=$multipart?fcg_support_limits($config)['maxFileBytes']+65536:64000;
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > $bodyLimit) reply(413, ['error'=>'Request exceeds the permitted size.']);
    if (!fcg_assistant_rate($config, $method, $method === 'GET' ? 120 : 60)) { header('Retry-After: 3600'); reply(429, ['error'=>'Too many requests. Please try later or use our Contact page.']); }
    session_name('fcg_assistant');
    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/chatbot/','secure'=>$secure,'httponly'=>true,'samesite'=>'Strict']);
    session_start();
    if(isset($_SESSION['order_review'])&&($_SESSION['order_review']['expires']??0)<time())unset($_SESSION['order_review']);
    if(isset($_SESSION['customer_review'])&&($_SESSION['customer_review']['expires']??0)<time())unset($_SESSION['customer_review']);
    $_SESSION['csrf'] = $_SESSION['csrf'] ?? bin2hex(random_bytes(32));
    $_SESSION['started'] = $_SESSION['started'] ?? time();
    if ($method === 'GET') reply(200, ['csrf'=>$_SESSION['csrf'],'today'=>fcg_booking_today(),'timezone'=>'Africa/Johannesburg','supportUploads'=>fcg_support_limits($config)]);
    if($multipart){
        if(($_POST['kind']??'')!=='support'||($_POST['action']??'')!=='upload')reply(415,['error'=>'File upload is available only in the support form.']);
        $request=$_POST;
    }else{
        if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) reply(415, ['error'=>'JSON required.']);
        $raw = file_get_contents('php://input', false, null, 0, 64001);
        if (strlen($raw) > 64000) reply(413, ['error'=>'Enquiry is too large.']);
        $request = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    }
    if (!is_array($request) || !is_string($request['csrf'] ?? null) || !hash_equals($_SESSION['csrf'], $request['csrf'])) reply(403, ['error'=>'Your session expired. Reopen the enquiry and review it again.']);
    if (($request['website'] ?? '') !== '' || time() - $_SESSION['started'] < 2) reply(422, ['error'=>'Please complete the form and try again.']);
    $kind=$request['kind']??'quotation';
    if (!in_array($kind,['quotation','booking','support','order','review'],true)) reply(400,['error'=>'Unknown request type.']);
    if($kind==='review'){require_once __DIR__.'/review-server.php';fcg_review_handle($config,$request);}
    if($kind==='order'){require_once __DIR__.'/order-server.php';fcg_order_handle($config,$request);}
    $support=$kind==='support';
    if($support&&($request['action']??'')==='upload'){
        if(!$multipart||!fcg_assistant_rate($config,'support-upload',10))reply(429,['error'=>'Attachment upload limit reached. Try later or submit without attachments.']);
        reply(200,['attachment'=>fcg_support_upload($config)]);
    }
    if(!empty($request['attachments'])||!empty($_FILES))reply(422,['error'=>'Files must be added through the support upload step.']);
    if($support&&($request['action']??'')==='removeUpload'){fcg_support_remove_upload($config,$request['token']??null);reply(200,['removed'=>true]);}
    $booking=$kind==='booking';
    $reviewKey=$support?'support_review':($booking?'booking_review':'review');
    $data = $support?fcg_support_validate($request['data']??null,($request['action']??'')==='status'):($booking ? fcg_booking_validate($request['data'] ?? null,($request['action']??'')==='status') : fcg_assistant_validate($request['data'] ?? null,($request['action']??'')==='status'));
    $hash = hash('sha256', json_encode($data, JSON_THROW_ON_ERROR));
    $identity = $data;
    unset($identity['source'], $identity['language']);
    if ($booking||$support) unset($identity['acknowledgement']);
    if($support){$identity['attachments']=array_map(static fn($file)=>array_diff_key($file,['id'=>true]),$identity['attachments']);usort($identity['attachments'],static fn($a,$b)=>strcmp($a['sha256'].$a['name'],$b['sha256'].$b['name']));}
    if(isset($identity['estimator']))$identity['estimator']=array_intersect_key($identity['estimator'],array_flip(['version','kind','configuration']));
    $fingerprint = hash('sha256', json_encode($identity, JSON_THROW_ON_ERROR));
    if (($request['action'] ?? '') === 'review') {
        if (!fcg_assistant_rate($config, 'review', 20)) reply(429, ['error'=>'Too many reviews. Please try later.']);
        $token = bin2hex(random_bytes(24));
        $_SESSION[$reviewKey] = ['token'=>$token, 'hash'=>$hash, 'expires'=>time()+1800];
        if(isset($data['estimator']))$_SESSION[$reviewKey]['estimator']=$data['estimator'];
        reply(200, ['token'=>$token, 'summary'=>$support?fcg_support_summary($data):($booking?fcg_booking_summary($data):fcg_assistant_summary($data))]);
    }
    if (!in_array($request['action'] ?? '', ['submit','status'], true)) reply(400, ['error'=>'Unknown action.']);
    $review = $_SESSION[$reviewKey] ?? [];
    if (!is_string($request['token'] ?? null) || !hash_equals($review['token'] ?? '', $request['token']) || ($review['hash'] ?? '') !== $hash || ($review['expires'] ?? 0) < time()) reply(409, ['error'=>'Please review the current details and confirm before submitting.']);
    $statusOnly = $request['action']==='status';
    if (!$statusOnly && ($request['confirmed'] ?? false)!==true) reply(409, ['error'=>'Please confirm the reviewed request before submitting.']);
    $reservation = fcg_assistant_state($config, function (&$state) use ($fingerprint, $statusOnly, $booking, $support) {
        $key = ($support?'support-send:':($booking?'booking-send:':'send:')) . hash_hmac('sha256', $fingerprint, $state['secret']);
        $entry = $state['entries'][$key] ?? null;
        if ($statusOnly) return ['key'=>$key] + ($entry ?? ['status'=>'not_attempted']);
        if ($entry && $entry['status']!=='retryable') return ['key'=>$key] + $entry;
        if ($entry && ($entry['attempts']??0)>=3) return ['key'=>$key,'status'=>'exhausted'];
        // Cryptographic references do not reveal identity and do not reset with a counter.
        $reference = $entry['reference'] ?? (($support?'FCG-SUP-':($booking?'FCG-BKG-':'FCG-ENQ-')) . substr(fcg_booking_today(),0,4) . '-' . strtoupper(bin2hex(random_bytes(16))));
        $state['entries'][$key] = ['status'=>'pending','reference'=>$reference,'attempts'=>($entry['attempts']??0)+1,'expires'=>time()+86400];
        return ['key'=>$key,'status'=>'reserved','reference'=>$reference];
    });
    if ($reservation['status'] === 'accepted') {
        if($support){try{fcg_support_delete_accepted($config,$data);}catch(Throwable $e){error_log('FCG support: duplicate attachment cleanup deferred to expiry job.');}}
        reply(200, ['accepted'=>true,'reference'=>$reservation['reference'],'duplicate'=>true]+($booking||$support?['status'=>'Request Received','acknowledgement'=>$reservation['acknowledgement']??'unknown']:[]));
    }
    if ($statusOnly && in_array($reservation['status'],['not_attempted','retryable'],true)) reply(200,['accepted'=>false,'retryable'=>true,'status'=>$reservation['status']]);
    if ($reservation['status'] !== 'reserved') reply(409, ['error'=>$reservation['status']==='exhausted'?'Retry limit reached. Please contact our sales team.':'Submission status is not yet confirmed. To avoid a duplicate, please check with our team before sending another enquiry.', 'uncertain'=>$reservation['status']!=='exhausted','retryable'=>false]);
    if (!fcg_assistant_rate($config, 'send', 5)) {
        fcg_assistant_state($config, function (&$state) use ($reservation) { $state['entries'][$reservation['key']]['status']='retryable'; $state['entries'][$reservation['key']]['attempts']--; });
        reply(429, ['error'=>'Submission limit reached. Please try later or use our Contact page.']);
    }
    session_write_close();
    try {
        if($support){
            try{$recipient=fcg_support_recipient($config);$content=fcg_support_email($data,$reservation['reference']);$content['attachments']=fcg_support_attachment_content($config,$data);}catch(Throwable $e){throw new FcgQuotationMailFailure(true);}
            fcg_assistant_deliver($config,$data,$content,$recipient);
        }
        elseif ($booking) fcg_assistant_deliver($config,$data,fcg_booking_email($data,$reservation['reference']));
        else fcg_assistant_send($config, $data, $reservation['reference']);
    } catch (FcgQuotationMailFailure $error) {
        // Do not log mail credentials, raw SMTP errors or customer data.
        error_log('FCG '.$kind.': reference=' . $reservation['reference'] . ' smtp_code=' . $error->smtpCode . ' retryable=' . ($error->retryable?'yes':'no'));
        fcg_assistant_state($config, function (&$state) use ($reservation,$error) { $state['entries'][$reservation['key']]['status'] = $error->retryable?'retryable':'unconfirmed'; });
        reply(503, ['error'=>$error->retryable?'Your request was not accepted by the email service. Your details are preserved; you may retry or contact our team.':'We could not confirm submission. Check the status or contact our team before sending again.', 'retryable'=>$error->retryable,'uncertain'=>!$error->retryable]);
    }
    $ack=($booking||$support)&&$data['acknowledgement']&&$config[$support?'support_acknowledgement':'booking_acknowledgement']?'pending':'not_requested';
    fcg_assistant_state($config, function (&$state) use ($reservation,$ack) { $state['entries'][$reservation['key']]['status'] = 'accepted';$state['entries'][$reservation['key']]['acknowledgement']=$ack; });
    if($support){try{fcg_support_delete_accepted($config,$data);}catch(Throwable $e){error_log('FCG support: accepted attachment cleanup deferred to expiry job.');}}
    if ($ack==='pending') {
        // Sales is already accepted. A failed acknowledgement must never resend sales mail.
        try {
            fcg_assistant_deliver($config,['name'=>'Future Creative Group','email'=>$config['from']],$support?fcg_support_email($data,$reservation['reference'],true):fcg_booking_email($data,$reservation['reference'],true),$data['email']);
            $ack='accepted';
        } catch (FcgQuotationMailFailure $error) {
            $ack=$error->retryable?'failed':'unconfirmed';
            error_log('FCG '.$kind.' acknowledgement: reference='.$reservation['reference'].' smtp_code='.$error->smtpCode);
        }
        try { fcg_assistant_state($config,function (&$state) use ($reservation,$ack) {$state['entries'][$reservation['key']]['acknowledgement']=$ack;}); }
        catch (Throwable $error) {error_log('FCG '.$kind.' acknowledgement: status storage unavailable.');}
    }
    reply(200, ['accepted'=>true,'reference'=>$reservation['reference']]+($booking||$support?['status'=>'Request Received','acknowledgement'=>$ack]:[]));
} catch (InvalidArgumentException $error) {
    reply(422, ['error'=>$error->getMessage()]);
} catch (JsonException $error) {
    reply(400, ['error'=>'Invalid request data.']);
} catch (Throwable $error) {
    error_log('FCG assistant: backend unavailable; inspect server configuration.');
    reply(503, ['error'=>'The enquiry service is temporarily unavailable. Please use our Contact page or WhatsApp.']);
}
