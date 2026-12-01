<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    header('Cache-Control: no-store');
    exit;
}
require_once __DIR__.'/estimator-server.php';

function fcg_quotation_schema(): array {
    static $schema;
    if ($schema === null) $schema = json_decode(file_get_contents(__DIR__ . '/quotation.json'), true, 512, JSON_THROW_ON_ERROR);
    return $schema;
}

function fcg_quotation_legacy(array $input): array {
    // Old cached assistant clients still reach this same validator and mailer.
    $id = $input['service'] ?? '';
    $data = array_intersect_key($input, fcg_quotation_schema()['common']);
    $data['services'] = [$id]; $data['answers'] = []; $data['version'] = 2;
    $data['source'] = 'FCG Virtual Assistant'; $data['language'] = $data['language'] ?? 'en';
    $maps = ['website'=>['websiteType'=>'type','features'=>'features','domain'=>'domain'], 'security'=>['property'=>'property','cameras'=>'cameras'], 'networking'=>['property'=>'property','coverage'=>'coverage','users'=>'users'], 'voip'=>['extensions'=>'extensions']];
    foreach ($maps[$id] ?? [] as $old=>$new) if (is_string($input[$old] ?? null)) $data['answers'][$id][$new] = $input[$old];
    foreach (fcg_quotation_schema()['services'] as $s) if ($s['id'] === $id) foreach ($s['fields'] as $field) {
        $value = $data['answers'][$id][$field['id']] ?? '';
        if (isset($field['options']) && !in_array($value, $field['options'], true)) $data['answers'][$id][$field['id']] = 'Not sure';
        elseif ($field['required'] && $value === '') $data['answers'][$id][$field['id']] = 'Not sure';
    }
    return $data;
}

function fcg_quotation_value($value, array $rules): string {
    if (!is_string($value)) throw new InvalidArgumentException('Please check ' . $rules['label'] . '.');
    $value = trim($value);
    if (!preg_match('//u', $value) || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value)) throw new InvalidArgumentException('Invalid characters in ' . $rules['label'] . '.');
    $length = preg_match_all('/./us', $value);
    $minimum = $rules['minLength'] ?? (!empty($rules['required']) ? 1 : 0);
    if ($length < $minimum || $length > $rules['maxLength']) throw new InvalidArgumentException('Please check ' . $rules['label'] . '.');
    if ($value !== '' && isset($rules['options']) && !in_array($value, $rules['options'], true)) throw new InvalidArgumentException('Please select a listed option for ' . $rules['label'] . '.');
    return $value;
}

function fcg_assistant_validate($input,bool $statusOnly=false): array {
    if (!is_array($input)) throw new InvalidArgumentException('Please complete your quotation details.');
    if (!empty($input['attachments'])) throw new InvalidArgumentException('Attachments are not enabled. Please ask our team for a secure way to share files.');
    if (!isset($input['version']) && isset($input['service'])) $input = fcg_quotation_legacy($input);
    if (($input['version'] ?? null) !== 2) throw new InvalidArgumentException('Please refresh the quotation form.');
    $schema = fcg_quotation_schema(); $data = ['version'=>2];
    foreach ($schema['common'] as $key=>$rules) $data[$key] = fcg_quotation_value($input[$key] ?? '', $rules);
    foreach (['name','company','email','phone'] as $key) if (preg_match('/[\r\n]/', $data[$key])) throw new InvalidArgumentException('Invalid ' . $schema['common'][$key]['label'] . '.');
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Please enter a valid email address.');
    $digits = preg_replace('/\D/', '', $data['phone']);
    if (!preg_match('/^' . $schema['common']['phone']['pattern'] . '$/', $data['phone']) || strlen($digits)<$schema['common']['phone']['minDigits'] || strlen($digits)>$schema['common']['phone']['maxDigits']) throw new InvalidArgumentException('Please enter a phone number with 7–15 digits, including the country code where needed.');
    $services = $input['services'] ?? [];
    if (!is_array($services) || count($services)<1 || count($services)>count($schema['services'])) throw new InvalidArgumentException('Please select at least one service.');
    $known = array_column($schema['services'], null, 'id');
    foreach ($services as $id) if (!is_string($id) || !isset($known[$id])) throw new InvalidArgumentException('Please select a listed service.');
    $data['services'] = array_values(array_unique($services)); sort($data['services']);
    if (array_intersect($data['services'], ['security','alarm','access','networking']) && $data['location']==='') throw new InvalidArgumentException('Please enter your installation location.');
    if (isset($input['answers']) && !is_array($input['answers'])) throw new InvalidArgumentException('Please check the service-specific answers.');
    $data['answers'] = [];
    foreach ($data['services'] as $id) {
        $answers = $input['answers'][$id] ?? [];
        if (!is_array($answers)) throw new InvalidArgumentException('Please check the answers for ' . $known[$id]['label'] . '.');
        $data['answers'][$id] = [];
        foreach ($known[$id]['fields'] as $field) $data['answers'][$id][$field['id']] = fcg_quotation_value($answers[$field['id']] ?? '', $field);
    }
    if(isset($input['estimator'])){$data['estimator']=fcg_estimator_attach($input['estimator'],$data,$statusOnly);$data['source']='Price Estimator';}
    elseif($data['source']==='Price Estimator')throw new InvalidArgumentException('Please attach an estimator configuration or choose a normal quotation enquiry.');
    return $data;
}

function fcg_assistant_summary(array $data): array {
    $schema = fcg_quotation_schema(); $services = array_column($schema['services'], null, 'id');
    $summary = [];
    foreach ($schema['common'] as $key=>$rules) {
        $value = $data[$key];
        if ($key==='language') $value = ['en'=>'English','zu'=>'isiZulu','nso'=>'Sepedi'][$value];
        $summary[$rules['label']] = $value!=='' ? $value : 'Not supplied';
    }
    $summary['Selected services'] = implode(', ', array_map(static fn($id)=>$services[$id]['label'], $data['services']));
    foreach ($data['services'] as $id) foreach ($services[$id]['fields'] as $field) {
        $value = $data['answers'][$id][$field['id']];
        $summary[$services[$id]['label'] . ' — ' . $field['label']] = $value!=='' ? $value : 'Not supplied';
    }
    $summary['Attachments'] = 'None — file uploads are disabled';
    if(isset($data['estimator']))$summary+=fcg_estimator_summary($data['estimator']['estimate']);
    return $summary;
}

function fcg_assistant_email(array $data, string $reference): array {
    $details = fcg_assistant_summary($data);
    $summary = ['Enquiry reference'=>$reference, 'Date & time'=>(new DateTimeImmutable('now', new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d H:i:s T')] + $details;
    if ($data['source']==='FCG Virtual Assistant') $summary['Conversation summary'] = 'The visitor discussed ' . $details['Selected services'] . ' with the FCG Virtual Assistant, transferred the relevant requirements to the website form, reviewed the details and explicitly confirmed this request. The structured service answers above are the submitted requirements; no full chat transcript is retained.';
    $esc = static fn($s)=>htmlspecialchars($s, ENT_QUOTES|ENT_SUBSTITUTE, 'UTF-8');
    $rows=''; $plain='';
    foreach ($summary as $label=>$value) {
        $rows.='<tr><th style="text-align:left;vertical-align:top;padding:12px;border-bottom:1px solid #ddd;width:35%">'.$esc($label).'</th><td style="padding:12px;border-bottom:1px solid #ddd">'.nl2br($esc($value)).'</td></tr>';
        $plain.=$label.': '.$value."\n\n";
    }
    return ['subject'=>isset($data['estimator'])?($data['estimator']['kind']==='website'?'WEBSITE ESTIMATE ENQUIRY':'CCTV ESTIMATE ENQUIRY').' | '.$data['name']:'NEW QUOTATION REQUEST | '.$details['Selected services'].' | '.$data['name'],
        'html'=>'<!doctype html><html lang="en"><body style="margin:0;background:#f1f3f6;font-family:Arial,sans-serif;color:#142033"><div style="max-width:720px;margin:24px auto;background:white"><div style="padding:28px;background:#0a0e16;border-top:5px solid #f5a524;color:white"><h1 style="font-size:22px">Future Creative Group</h1><p>New Quotation Enquiry</p><p>'.$esc($reference).'</p></div><div style="padding:20px"><table style="width:100%;border-collapse:collapse">'.$rows.'</table><p style="font-size:12px;color:#4b5563">The customer authorised contact about this enquiry. No marketing consent was collected. This is a quotation request, not a commercial quotation or invoice.</p></div></div></body></html>', 'text'=>$plain];
}

class FcgQuotationMailFailure extends RuntimeException {
    public bool $retryable;
    public int $smtpCode;
    public function __construct(bool $retryable, int $smtpCode=0) { parent::__construct('SMTP acceptance was not confirmed.'); $this->retryable=$retryable; $this->smtpCode=$smtpCode; }
}

function fcg_assistant_send(array $config, array $data, string $reference): void {
    fcg_assistant_deliver($config, $data, fcg_assistant_email($data, $reference));
}

// Shared transport. Recipients and content are chosen by server code only.
function fcg_assistant_deliver(array $config, array $data, array $content, string $recipient='sales@futurecreativegroup.co.za'): void {
    $smtp = null;
    try {
        if (!$config['host'] || !$config['from'] || !is_file($config['autoload'])) throw new RuntimeException('SMTP not configured.');
        if (!filter_var($config['from'], FILTER_VALIDATE_EMAIL) || !preg_match('/@(?:futurecreativegroup\.co\.za|fcgcloud\.co\.za)$/i', $config['from'])) throw new RuntimeException('Company sender required.');
        $test=getenv('FCG_ASSISTANT_TEST')==='1' && in_array($config['host'],['127.0.0.1','localhost'],true) && in_array($_SERVER['REMOTE_ADDR']??'127.0.0.1',['127.0.0.1','::1'],true);
        if (!$test && !in_array($config['encryption'],['tls','ssl'],true)) throw new RuntimeException('Encrypted SMTP required.');
        require_once $config['autoload'];
        // Snapshot DATA outcome before PHPMailer resets its protocol error state.
        $smtp=new class extends \PHPMailer\PHPMailer\SMTP {
            public bool $dataStarted=false;
            public bool $dataAccepted=false;
            public int $failureCode=0;
            public function data($message) {
                $this->dataStarted=true;
                $result=parent::data($message);
                $this->dataAccepted=$result;
                $this->failureCode=(int)($this->getError()['smtp_code']??0);
                return $result;
            }
        };
        $mail=new \PHPMailer\PHPMailer\PHPMailer(true);$mail->setSMTPInstance($smtp);
        $mail->isSMTP();$mail->Host=$config['host'];$mail->Port=(int)$config['port'];
        $mail->SMTPAuth=$config['username']!=='';$mail->Username=$config['username'];$mail->Password=$config['password'];
        $mail->SMTPSecure=$config['encryption']==='ssl'?'ssl':($config['encryption']==='tls'?'tls':'');
        $mail->SMTPAutoTLS=!$test;$mail->Timeout=15;$smtp->Timelimit=20;$mail->SMTPDebug=0;$mail->CharSet='UTF-8';
        $mail->setFrom($config['from'],'Future Creative Group');$mail->addAddress($recipient);$mail->addReplyTo($data['email'],$data['name']);
        $mail->Subject=$content['subject'];$mail->Body=$content['html'];$mail->AltBody=$content['text'];$mail->isHTML(true);
        foreach($content['attachments']??[] as $attachment)$mail->addStringAttachment($attachment['content'],$attachment['name'],'base64',$attachment['mime'],'attachment');
        if(!$mail->send())throw new RuntimeException('SMTP failed.');
    } catch (Throwable $error) {
        $code=$smtp ? ($smtp->failureCode ?: (int)($smtp->getError()['smtp_code']??0)) : 0;
        $retryable=!$smtp || (!$smtp->dataAccepted && (!$smtp->dataStarted || ($code>=400 && $code<=599)));
        throw new FcgQuotationMailFailure($retryable,$code);
    }
}
