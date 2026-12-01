<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    header('Cache-Control: no-store');
    exit;
}

function fcg_review_schema(): array {
    static $schema;
    return $schema ??= json_decode(file_get_contents(__DIR__ . '/review.json'), true, 32, JSON_THROW_ON_ERROR);
}

function fcg_review_keys(array $data, array $allowed): void {
    if (array_diff(array_keys($data), $allowed)) throw new InvalidArgumentException('Unsupported review field.');
}

function fcg_review_validate($input): array {
    if (!is_array($input) || array_is_list($input)) throw new InvalidArgumentException('Please complete your review.');
    fcg_review_keys($input, ['version','name','company','email','phone','service','projectReference','review','rating','serviceDate','recommend','contactConsent','publicationConsent','display','acknowledgement']);
    if (($input['version'] ?? null) !== 1) throw new InvalidArgumentException('Please refresh the review form.');
    if (($input['contactConsent'] ?? null) !== true) throw new InvalidArgumentException('Please confirm your genuine experience and permission to contact you for verification.');
    if ((array_key_exists('publicationConsent', $input) && !is_bool($input['publicationConsent'])) || !is_bool($input['acknowledgement'] ?? null)) throw new InvalidArgumentException('Please check the consent and acknowledgement choices.');
    $schema = fcg_review_schema();
    $data = ['version'=>1];
    foreach ($schema['fields'] as $key=>$rules) $data[$key] = fcg_quotation_value($input[$key] ?? '', $rules);
    foreach (['name','company','email','phone','projectReference','serviceDate'] as $key) {
        if (preg_match('/[\r\n]/', $data[$key])) throw new InvalidArgumentException('Please enter ' . $schema['fields'][$key]['label'] . ' on one line.');
    }
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Enter a valid private verification email address.');
    if ($data['phone'] !== '') {
        $digits = preg_replace('/\D/', '', $data['phone']);
        if (!preg_match('/^\+?[0-9() .-]+$/', $data['phone']) || strlen($digits) < 7 || strlen($digits) > 15) throw new InvalidArgumentException('Enter a phone number with 7–15 digits or leave it blank.');
    }
    $service = $input['service'] ?? null;
    if (!is_string($service) || !in_array($service, array_column($schema['services'], 'id'), true)) throw new InvalidArgumentException('Choose a listed service received.');
    $data['service'] = $service;
    $rating = $input['rating'] ?? null;
    if ($rating !== null && (!is_int($rating) || $rating < 1 || $rating > 5)) throw new InvalidArgumentException('Choose a rating from 1 to 5, or leave it unanswered.');
    $data['rating'] = $rating;
    if ($data['serviceDate'] !== '' && (!preg_match('/^[0-9]{4}-(0[1-9]|1[0-2])$/', $data['serviceDate']) || $data['serviceDate'] < '1900-01' || $data['serviceDate'] > substr(fcg_booking_today(), 0, 7))) throw new InvalidArgumentException('Choose a valid service month that is not in the future.');
    $recommend = $input['recommend'] ?? 'prefer_not_say';
    if (!is_string($recommend) || !in_array($recommend, $schema['recommendOptions'], true)) throw new InvalidArgumentException('Choose a listed recommendation option.');
    $data['recommend'] = $recommend;
    // Review text remains literal text. Links and email addresses are not accepted
    // in feedback, and neither HTML nor Markdown is interpreted as public content.
    if (preg_match('~(?:https?://|www\.|mailto:|(?:[a-z][a-z0-9+.-]*://)|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\[[^\]]*\]\([^)]*\)|\b(?:[a-z0-9-]+\.)+(?:com|net|org|co\.za|io|biz|info|za)\b)~iu', $data['review'])) throw new InvalidArgumentException('Please remove website links and email addresses from your written review.');
    $display = $input['display'] ?? null;
    if (!is_array($display) || array_is_list($display)) throw new InvalidArgumentException('Choose your public display preferences.');
    fcg_review_keys($display, ['mode','showCompany','logoRequested']);
    if (!is_string($display['mode'] ?? null) || !in_array($display['mode'], $schema['displayModes'], true) || !is_bool($display['showCompany'] ?? null) || !is_bool($display['logoRequested'] ?? null)) throw new InvalidArgumentException('Choose your public display preferences.');
    if ($display['mode'] === 'anonymous' && ($display['showCompany'] || $display['logoRequested'])) throw new InvalidArgumentException('Anonymous feedback cannot display a company name or logo.');
    if (($display['mode'] === 'company' || $display['showCompany'] || $display['logoRequested']) && $data['company'] === '') throw new InvalidArgumentException('Enter a company name before selecting company display.');
    if (($display['mode'] === 'company' || $display['logoRequested']) && !$display['showCompany']) throw new InvalidArgumentException('Choose company display for a company name or future logo request.');
    $data['contactConsent'] = true;
    $data['publicationConsent'] = $input['publicationConsent'] ?? false;
    $data['display'] = ['mode'=>$display['mode'],'showCompany'=>$display['showCompany'],'logoRequested'=>$display['logoRequested']];
    $data['acknowledgement'] = $input['acknowledgement'];
    return $data;
}

function fcg_review_summary(array $data): array {
    $schema = fcg_review_schema();
    $services = array_column($schema['services'], 'label', 'id');
    $modes = ['full'=>'Full name','first'=>'First name only','company'=>'Company name only','anonymous'=>'Anonymous'];
    return [
        'Moderation status'=>'Unpublished — pending customer verification and staff approval',
        'Workflow'=>'Email-based private moderation; no automatic publication',
        'Private full name'=>$data['name'],
        'Private company'=>$data['company'] ?: 'Not supplied',
        'Private verification email'=>$data['email'],
        'Private phone'=>$data['phone'] ?: 'Not supplied',
        'Service received'=>$services[$data['service']],
        'Private project or reference'=>$data['projectReference'] ?: 'Not supplied',
        'Written review'=>$data['review'],
        'Reviewer rating'=>$data['rating'] === null ? 'Not supplied' : $data['rating'] . ' out of 5',
        'Approximate service month'=>$data['serviceDate'] ?: 'Not supplied',
        'Would recommend'=>['yes'=>'Yes','no'=>'No','prefer_not_say'=>'Not answered'][$data['recommend']],
        'Contact verification consent'=>$schema['contactConsent'],
        'Publication permission'=>$data['publicationConsent'] ? $schema['publicationConsent'] : 'NOT GIVEN — keep this feedback private unless separate authorisation is later confirmed',
        'Requested display'=>$modes[$data['display']['mode']],
        'Company display requested'=>$data['display']['showCompany'] ? 'Yes; separate publication permission and staff approval required' : 'No',
        'Logo requested'=>$data['display']['logoRequested'] ? 'Yes; logo permission must be separately obtained and recorded before use' : 'No',
        'Acknowledgement email requested'=>$data['acknowledgement'] ? 'Yes' : 'No',
    ];
}

function fcg_review_recipient(array $config): string {
    $recipient = $config['reviews_recipient'] ?? '';
    if ($recipient === '') return 'sales@futurecreativegroup.co.za';
    if (!is_string($recipient) || !filter_var($recipient, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $recipient)) throw new RuntimeException('Invalid private reviews recipient.');
    return $recipient;
}

function fcg_review_email(array $data, string $reference, bool $acknowledgement=false): array {
    $esc = static fn($value)=>htmlspecialchars((string)$value, ENT_QUOTES|ENT_SUBSTITUTE, 'UTF-8');
    if ($acknowledgement) {
        $text = "Thank you for sharing your experience with Future Creative Group.\n\nYour review has been received and will be assessed before publication.\n\nReference: " . $reference . "\n\nWe appreciate your feedback.\n\nThis acknowledgement does not verify the customer relationship or promise publication. Contact sales@futurecreativegroup.co.za for correction or withdrawal.";
        return ['subject'=>'Future Creative Group — Review Received ' . $reference, 'html'=>'<!doctype html><html lang="en"><body><h1>Future Creative Group</h1><p>' . nl2br($esc($text)) . '</p></body></html>', 'text'=>$text];
    }
    $summary = ['Review reference'=>$reference,'Submission date'=>(new DateTimeImmutable('now', new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d H:i:s T')] + fcg_review_summary($data);
    $summary['Required staff actions'] = 'Inspect the original feedback; verify the customer relationship or service using authorised evidence; confirm exact wording and field-specific publication consent; record evidence privately, approval/rejection and approval date. Do not publish on receipt of this email. Do not reject genuine criticism merely because it is negative. Correct meaning only with reviewer approval. Provide correction and withdrawal handling.';
    $summary['Privacy and retention'] = fcg_review_schema()['retentionNotice'];
    $rows = ''; $text = '';
    foreach ($summary as $label=>$value) {
        $rows .= '<tr><th style="padding:12px;text-align:left;vertical-align:top">' . $esc($label) . '</th><td style="padding:12px">' . nl2br($esc($value)) . '</td></tr>';
        $text .= $label . ': ' . $value . "\n\n";
    }
    return ['subject'=>'NEW CUSTOMER REVIEW | ' . $reference . ' | VERIFICATION REQUIRED','html'=>'<!doctype html><html lang="en"><body style="font-family:Arial,sans-serif;color:#142033"><h1>Future Creative Group</h1><p>Private customer feedback. Verification and explicit staff publication are required.</p><table style="border-collapse:collapse">' . $rows . '</table></body></html>','text'=>$text];
}

// This ledger is duplicate-protection metadata, not a review database or inbox.
// Full feedback and contact details are never written to this store or a session.
function fcg_review_ledger(array $config, callable $operation) {
    $base = $config['storage'];
    if (!is_string($base) || is_link($base)) throw new RuntimeException('Invalid private review storage.');
    if (!is_dir($base) && !mkdir($base, 0700, true) && !is_dir($base)) throw new RuntimeException('Private review storage unavailable.');
    $root = str_replace('\\', '/', realpath(dirname(__DIR__)));
    $resolved = str_replace('\\', '/', realpath($base));
    if ($resolved === $root || str_starts_with($resolved, $root . '/')) throw new RuntimeException('Review storage must be outside the public website.');
    $dir = $base . '/reviews';
    if (is_link($dir)) throw new RuntimeException('Invalid private review storage.');
    if (!is_dir($dir) && !mkdir($dir, 0700) && !is_dir($dir)) throw new RuntimeException('Private review storage unavailable.');
    if (!chmod($dir, 0700)) throw new RuntimeException('Private review storage permissions unavailable.');
    foreach (['receipts.json','ledger.lock'] as $name) if (is_link($dir . '/' . $name)) throw new RuntimeException('Invalid review receipt storage.');
    $lock = fopen($dir . '/ledger.lock', 'c+b');
    if (!$lock) throw new RuntimeException('Review receipt lock unavailable.');
    if (!chmod($dir . '/ledger.lock', 0600) || !flock($lock, LOCK_EX)) { fclose($lock); throw new RuntimeException('Review receipt lock unavailable.'); }
    $temp = null;
    try {
        $file = $dir . '/receipts.json';
        clearstatcache(true, $file);
        if (is_file($file) && (filesize($file) > 4000000 || !chmod($file, 0600))) throw new RuntimeException('Review receipt storage limit.');
        $state = is_file($file) ? json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR) : ['secret'=>bin2hex(random_bytes(32)), 'entries'=>[]];
        if (!is_string($state['secret'] ?? null) || !preg_match('/^[a-f0-9]{64}$/', $state['secret']) || !is_array($state['entries'] ?? null)) throw new RuntimeException('Invalid review receipts.');
        $pruned = 0;
        foreach ($state['entries'] as $key=>$entry) {
            if (!is_array($entry) || !is_int($entry['expires'] ?? null)) throw new RuntimeException('Invalid review receipt.');
            if ($entry['expires'] <= time()) { unset($state['entries'][$key]); $pruned++; }
        }
        $tempsPruned = 0;
        foreach (glob($dir . '/*.tmp') ?: [] as $orphan) {
            if (preg_match('/^[a-f0-9]{32}\.tmp$/', basename($orphan)) && !is_link($orphan) && filemtime($orphan) < time() - 3600 && unlink($orphan)) $tempsPruned++;
        }
        $result = $operation($state, $pruned, $tempsPruned);
        if (count($state['entries']) > 10000) throw new RuntimeException('Review receipt storage limit.');
        $json = json_encode($state, JSON_THROW_ON_ERROR);
        if (strlen($json) > 4000000) throw new RuntimeException('Review receipt storage limit.');
        $temp = $dir . '/' . bin2hex(random_bytes(16)) . '.tmp';
        $stream = fopen($temp, 'x+b');
        if (!$stream) throw new RuntimeException('Review receipt write failed.');
        try {
            if (!chmod($temp, 0600) || fwrite($stream, $json) !== strlen($json) || !fflush($stream) || (function_exists('fsync') && !fsync($stream))) throw new RuntimeException('Review receipt write failed.');
        } finally { fclose($stream); }
        $committed = false;
        for ($attempt=0; $attempt<6; $attempt++) {
            if (@rename($temp, $file)) { $committed = true; break; }
            usleep(20000 * ($attempt + 1));
        }
        if (!$committed) throw new RuntimeException('Review receipt commit failed.');
        $temp = null;
        return $result;
    } finally {
        if ($temp && is_file($temp)) unlink($temp);
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function fcg_review_handle(array $config, array $request): void {
    fcg_review_keys($request, ['kind','action','csrf','website','data','token','confirmed']);
    $action = $request['action'] ?? '';
    if (!in_array($action, ['review','submit','status'], true)) reply(400, ['error'=>'Unknown review action.']);
    $data = fcg_review_validate($request['data'] ?? null);
    $hash = hash('sha256', json_encode($data, JSON_THROW_ON_ERROR));
    if ($action === 'review') {
        if (!fcg_assistant_rate($config, 'review', 20)) reply(429, ['error'=>'Too many review steps. Please try later.']);
        $token = bin2hex(random_bytes(24));
        $_SESSION['customer_review'] = ['token'=>$token,'hash'=>$hash,'expires'=>time()+1800];
        reply(200, ['token'=>$token,'summary'=>fcg_review_summary($data)]);
    }
    $review = $_SESSION['customer_review'] ?? [];
    if (!is_string($request['token'] ?? null) || !hash_equals($review['token'] ?? '', $request['token']) || ($review['hash'] ?? '') !== $hash || ($review['expires'] ?? 0) < time()) reply(409, ['error'=>'Please review your current feedback before checking or confirming it.']);
    if ($action === 'submit' && ($request['confirmed'] ?? null) !== true) reply(409, ['error'=>'Please explicitly confirm the reviewed feedback before submitting.']);
    $identity = $data;
    unset($identity['acknowledgement']);
    $identity['email'] = strtolower($identity['email']);
    $identity['phone'] = preg_replace('/\D/', '', $identity['phone']);
    $fingerprint = hash('sha256', json_encode($identity, JSON_THROW_ON_ERROR));
    $reservation = fcg_review_ledger($config, static function (&$state) use ($fingerprint, $action) {
        $key = hash_hmac('sha256', $fingerprint, $state['secret']);
        $entry = $state['entries'][$key] ?? null;
        if ($action === 'status') return ['key'=>$key] + ($entry ?? ['status'=>'not_attempted']);
        if ($entry && $entry['status'] !== 'retryable') return ['key'=>$key] + $entry;
        if ($entry && ($entry['attempts'] ?? 0) >= 3) return ['key'=>$key,'status'=>'exhausted','reference'=>$entry['reference']];
        $entry = ['status'=>'sending','reference'=>$entry['reference'] ?? 'FCG-REV-' . substr(fcg_booking_today(), 0, 4) . '-' . strtoupper(bin2hex(random_bytes(16))),'attempts'=>($entry['attempts'] ?? 0)+1,'expires'=>time()+604800,'acknowledgement'=>'not_requested'];
        $state['entries'][$key] = $entry;
        return ['key'=>$key] + $entry + ['reserved'=>true];
    });
    $status = fcg_review_schema()['status'];
    if ($reservation['status'] === 'accepted') reply(200, ['accepted'=>true,'reference'=>$reservation['reference'],'status'=>$status,'acknowledgement'=>$reservation['acknowledgement'],'duplicate'=>true]);
    if ($action === 'status' && in_array($reservation['status'], ['not_attempted','retryable'], true)) reply(200, ['accepted'=>false,'retryable'=>true,'status'=>$reservation['status']]);
    if (empty($reservation['reserved'])) reply(409, ['error'=>$reservation['status'] === 'exhausted' ? 'The retry limit was reached. Please contact sales with your review reference.' : 'Submission is not confirmed. Please contact sales before sending this feedback again.','reference'=>$reservation['reference'] ?? null,'uncertain'=>$reservation['status'] !== 'exhausted','retryable'=>false]);
    $update = static function (array $values) use ($config, $reservation) {
        return fcg_review_ledger($config, static function (&$state) use ($reservation, $values) {
            if (!isset($state['entries'][$reservation['key']])) throw new RuntimeException('Review receipt disappeared.');
            $state['entries'][$reservation['key']] = array_replace($state['entries'][$reservation['key']], $values);
            return true;
        });
    };
    if (!fcg_assistant_rate($config, 'send', 5)) {
        $update(['status'=>'retryable','attempts'=>$reservation['attempts']-1]);
        reply(429, ['error'=>'Submission limit reached. Please try later or contact sales.','retryable'=>true]);
    }
    session_write_close();
    try {
        try { $recipient = fcg_review_recipient($config); $content = fcg_review_email($data, $reservation['reference']); }
        catch (Throwable $error) { throw new FcgQuotationMailFailure(true); }
        fcg_assistant_deliver($config, $data, $content, $recipient);
    } catch (FcgQuotationMailFailure $error) {
        $update(['status'=>$error->retryable ? 'retryable' : 'unconfirmed']);
        error_log('FCG review: reference=' . $reservation['reference'] . ' retryable=' . ($error->retryable ? 'yes' : 'no'));
        reply(503, ['error'=>$error->retryable ? 'The email service rejected this feedback. You may retry the same reviewed request.' : 'We could not confirm submission. Check its status or contact sales before sending it again.','retryable'=>$error->retryable,'uncertain'=>!$error->retryable,'reference'=>$reservation['reference']]);
    }
    $ack = $data['acknowledgement'] && ($config['review_acknowledgement'] ?? true) ? 'pending' : 'not_requested';
    try { $update(['status'=>'accepted','acknowledgement'=>$ack]); }
    catch (Throwable $error) { reply(503, ['error'=>'Your feedback may have reached the private mailbox, but its receipt could not be recorded. Contact sales before submitting again.','uncertain'=>true,'retryable'=>false,'reference'=>$reservation['reference']]); }
    if ($ack === 'pending') {
        try {
            fcg_assistant_deliver($config, ['name'=>'Future Creative Group','email'=>$config['from']], fcg_review_email($data, $reservation['reference'], true), $data['email']);
            $ack = 'accepted';
        } catch (FcgQuotationMailFailure $error) { $ack = $error->retryable ? 'failed' : 'unconfirmed'; }
        try { $update(['acknowledgement'=>$ack]); } catch (Throwable $error) { $ack = 'unknown'; }
    }
    reply(200, ['accepted'=>true,'reference'=>$reservation['reference'],'status'=>$status,'acknowledgement'=>$ack]);
}
