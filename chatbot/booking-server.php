<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    header('Cache-Control: no-store');
    exit;
}

function fcg_booking_schema(): array {
    static $schema;
    return $schema ??= json_decode(file_get_contents(__DIR__ . '/booking.json'), true, 512, JSON_THROW_ON_ERROR);
}

function fcg_booking_today(): string {
    return (new DateTimeImmutable('now', new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d');
}

function fcg_booking_validate($input,bool $allowPast=false): array {
    if (!is_array($input) || ($input['version'] ?? null)!==1) throw new InvalidArgumentException('Please refresh the booking form.');
    if (!empty($input['attachments'])) throw new InvalidArgumentException('File uploads are not enabled.');
    $schema=fcg_booking_schema(); $data=['version'=>1];
    foreach ($schema['fields'] as $key=>$rules) $data[$key]=fcg_quotation_value($input[$key]??'', $rules);
    foreach (['name','company','email','phone'] as $key) if (preg_match('/[\r\n]/', $data[$key])) throw new InvalidArgumentException('Invalid ' . $schema['fields'][$key]['label'] . '.');
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Please enter a valid email address.');
    $phone=fcg_quotation_schema()['common']['phone']; $digits=preg_replace('/\D/', '', $data['phone']);
    if (!preg_match('/^'.$phone['pattern'].'$/', $data['phone']) || strlen($digits)<$phone['minDigits'] || strlen($digits)>$phone['maxDigits']) throw new InvalidArgumentException('Please enter a phone number with 7 to 15 digits.');
    $known=array_column(fcg_quotation_schema()['services'], null, 'id'); $services=$input['services']??[];
    if (!is_array($services) || count($services)<1 || count($services)>count($known)) throw new InvalidArgumentException('Please select at least one service.');
    foreach ($services as $id) if (!is_string($id) || !isset($known[$id])) throw new InvalidArgumentException('Please select a listed service.');
    $data['services']=array_values(array_unique($services));sort($data['services']);
    foreach (['preferredDate','alternativeDate'] as $key) {
        if ($data[$key]==='') continue;
        $date=DateTimeImmutable::createFromFormat('!Y-m-d', $data[$key], new DateTimeZone('Africa/Johannesburg'));
        if (!$date || $date->format('Y-m-d')!==$data[$key] || (!$allowPast && $data[$key]<fcg_booking_today())) throw new InvalidArgumentException('Please choose today or a future date for '.$schema['fields'][$key]['label'].'.');
    }
    if ($data['alternativeDate']!=='' && $data['alternativeDate']===$data['preferredDate']) throw new InvalidArgumentException('Choose a different alternative date, or leave it empty.');
    $onsite=in_array($data['type'],['On-Site Assessment','Technical Site Survey'],true);
    $required=$onsite?['address','province','city']:[];
    if ($data['type']==='On-Site Assessment') $required[]='property';
    if ($data['type']==='Technical Site Survey') $required=array_merge($required,['infrastructure','equipment']);
    if ($data['type']==='Online Consultation') $required[]='communication';
    foreach ($required as $key) if ($data[$key]==='') throw new InvalidArgumentException('Please complete '.$schema['fields'][$key]['label'].'.');
    // Do not retain hidden physical-site answers for remote requests.
    if (!$onsite) $data['address']='';
    if ($data['type']!=='On-Site Assessment') $data['property']='';
    if ($data['type']!=='Technical Site Survey') {$data['infrastructure']='';$data['equipment']='';}
    if ($data['type']!=='Online Consultation') $data['communication']='';
    if (!is_bool($input['acknowledgement']??null)) throw new InvalidArgumentException('Please check the email acknowledgement preference.');
    $data['acknowledgement']=$input['acknowledgement'];
    if(isset($input['estimator'])){$data['estimator']=fcg_estimator_attach($input['estimator'],$data,$allowPast,'booking');$data['source']='Price Estimator';}
    elseif($data['source']==='Price Estimator')throw new InvalidArgumentException('Please attach the estimator requirements or start a normal booking request.');
    return $data;
}

function fcg_booking_services(array $data): string {
    $known=array_column(fcg_quotation_schema()['services'],null,'id');$labels=fcg_booking_schema()['serviceLabels'];
    return implode(', ',array_map(static fn($id)=>$labels[$id]??$known[$id]['label'],$data['services']));
}

function fcg_booking_summary(array $data): array {
    $summary=['Status'=>'Request Received - appointment pending confirmation','Services requested'=>fcg_booking_services($data)];
    foreach (fcg_booking_schema()['fields'] as $key=>$rules) {
        $value=$data[$key];
        if ($key==='language') $value=['en'=>'English','zu'=>'isiZulu','nso'=>'Sepedi'][$value];
        if ($value!=='' || !in_array($key,['address','property','infrastructure','equipment','communication'],true)) $summary[$rules['label']]=$value!==''?$value:'Not supplied';
    }
    $summary['Customer email acknowledgement']=$data['acknowledgement']?'Requested':'Not requested';
    $summary['Appointment confirmation']=fcg_booking_schema()['notice'];
    if(isset($data['estimator']))$summary+=fcg_estimator_summary($data['estimator']['estimate']);
    return $summary;
}

function fcg_booking_email(array $data,string $reference,bool $customer=false): array {
    $esc=static fn($s)=>htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    $notice=fcg_booking_schema()['notice'];
    $rows=['Booking reference'=>$reference,'Submitted'=>(new DateTimeImmutable('now',new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d H:i:s T')]+fcg_booking_summary($data);
    if ($customer) $rows=['Booking reference'=>$reference,'Requested service'=>fcg_booking_services($data),'Preferred date'=>$data['preferredDate'],'Preferred time'=>$data['period']];
    $htmlRows='';$plain='';
    foreach ($rows as $label=>$value) {$htmlRows.='<tr><th style="text-align:left;vertical-align:top;padding:12px;border-bottom:1px solid #d2dce4">'.$esc($label).'</th><td style="padding:12px;border-bottom:1px solid #d2dce4">'.nl2br($esc($value)).'</td></tr>';$plain.=$label.': '.$value."\n\n";}
    $intro=$customer?'Good day '.$data['name'].', thank you for submitting your consultation or site assessment request.':'FUTURE CREATIVE GROUP - NEW BOOKING REQUEST';
    if (!$customer) $notice='This appointment has not yet been confirmed. Contact the customer to confirm availability and any applicable assessment fees.';
    return ['subject'=>$customer?'Future Creative Group - Booking Request Received':'NEW BOOKING REQUEST | '.fcg_booking_services($data).' | '.$data['name'],
        'html'=>'<!doctype html><html lang="en"><body style="margin:0;background:#edf3f7;font-family:Arial,sans-serif;color:#142b3b"><div style="max-width:720px;margin:24px auto;background:#fff"><header style="padding:28px;background:#101d2b;border-top:5px solid #66bcdc;color:white"><h1 style="font-size:22px">Future Creative Group</h1><p>'.($customer?'Booking Request Received':'New Booking Request').'</p></header><div style="padding:24px"><p>'.$esc($intro).'</p><table style="width:100%;border-collapse:collapse">'.$htmlRows.'</table><p style="padding:16px;border-left:4px solid #247698;background:#edf3f7;font-weight:bold">'.$esc($notice).'</p><p>Kind regards,<br>Future Creative Group Pty Ltd<br>IT &bull; Security &bull; Digital Solutions</p></div></div></body></html>',
        'text'=>$intro."\n\n".$plain.$notice."\n\nKind regards,\nFuture Creative Group Pty Ltd\nIT - Security - Digital Solutions"];
}
