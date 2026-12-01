<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli' && realpath($_SERVER['SCRIPT_FILENAME']??'')===__FILE__) {http_response_code(403);header('Cache-Control: no-store');exit;}
require_once __DIR__.'/estimator-server.php';

function fcg_order_keys(array $data,array $keys): void {if(array_diff(array_keys($data),$keys))throw new InvalidArgumentException('Unsupported order field. Prices, discounts and recipients cannot be supplied.');}
function fcg_order_catalogue(): array {
    $c=json_decode(file_get_contents(__DIR__.'/order-catalogue.json'),true,512,JSON_THROW_ON_ERROR);
    foreach($c['sources'] as $file=>$hash)if(!hash_equals($hash,hash_file('sha256',dirname(__DIR__).'/'.$file)))throw new RuntimeException('Rebuild the approved order catalogue.');
    return $c;
}
function fcg_order_current(array $p,string $date): bool {return !isset($p['verifiedOn'])||($p['status']==='published'&&$p['verifiedOn']<=$date&&$p['reviewAfter']>=$date);}
function fcg_order_managed(array $c,array $p,$raw,string $date): array {
    if(!is_array($raw)||array_is_list($raw))throw new InvalidArgumentException('Check the managed service requirements.');
    $category=null;foreach($c['managed']['categories']??[] as $candidate)if(($raw['category']??null)===$candidate['id'])$category=$candidate;
    if(!$category||!in_array($p['id'],array_merge($category['plans'],[$category['customProductId']]),true))throw new InvalidArgumentException('Choose a plan for the selected managed service.');
    $fields=array_merge($category['fields'],$c['managed']['commonFields']);fcg_order_keys($raw,array_merge(['category'],array_keys($fields)));$out=['category'=>$category['id']];$labels=[['Managed service',$category['label']]];
    foreach($fields as $key=>$field){
        if($field['required']&&!array_key_exists($key,$raw))throw new InvalidArgumentException('Complete '.strtolower($field['label']).'.');$v=array_key_exists($key,$raw)?$raw[$key]:$field['default'];
        if($field['type']==='integer'){if(!is_int($v)||$v<$field['min']||$v>$field['max'])throw new InvalidArgumentException('Check '.strtolower($field['label']).'.');}
        elseif($field['type']==='enum'){if(!in_array($v,$field['options'],true))throw new InvalidArgumentException('Choose a listed '.strtolower($field['label']).'.');}
        else{
            $v=fcg_order_text($v,$field['label'],$field['maxLength']);if(preg_match('/\b(?:password|otp|pin|access code)\s*[:=]\s*\S+/i',$v))throw new InvalidArgumentException('Remove confidential credentials from your requirements.');
            if($v!==''&&$field['type']==='url'){ $u=parse_url($v);if(!filter_var($v,FILTER_VALIDATE_URL)||!in_array(strtolower($u['scheme']??''),['http','https'],true)||isset($u['user'])||isset($u['pass']))throw new InvalidArgumentException('Enter a public website URL without credentials.'); }
            if($v!==''&&$field['type']==='domain'&&!preg_match('/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i',$v))throw new InvalidArgumentException('Enter a domain name without a password, path or email address.');
            if($v!==''&&$field['type']==='date'){$d=DateTimeImmutable::createFromFormat('!Y-m-d',$v);$upper=((int)substr($date,0,4)+2).substr($date,4);if(!$d||$d->format('Y-m-d')!==$v||$v<$date||$v>$upper)throw new InvalidArgumentException('Choose a preferred start date within the next two years.');}
        }
        $out[$key]=$v;if($v!=='')$labels[]=[$field['label'],(string)$v];
    }
    $limit=$category['deviceLimits'][$p['id']]??null;if($limit&&$out['devices']>$limit)throw new InvalidArgumentException('This published plan covers up to '.$limit.' devices. Choose a tailored plan for this requirement.');
    return ['configuration'=>$out,'labels'=>$labels,'category'=>$category];
}
function fcg_order_calculate(array $c,array $pricing,$items,?string $date=null): array {
    $date??=fcg_booking_today();
    if(!is_array($items)||!array_is_list($items)||count($items)<1||count($items)>20)throw new InvalidArgumentException('Choose between 1 and 20 services.');
    $result=['items'=>[],'totals'=>['once'=>null,'monthly'=>null,'annual'=>null],'custom'=>[],'revision'=>$c['revision'],'vatNotice'=>'VAT is not calculated. VoIP prices exclude VAT; other tax treatment requires confirmation in the official quotation.'];$seen=[];
    $products=array_column($c['products'],null,'id');$seenProducts=[];$managedProducts=[];
    foreach($items as $item){
        if(!is_array($item))throw new InvalidArgumentException('Check the basket.');fcg_order_keys($item,['productId','quantity','configuration']);
        $p=is_string($item['productId']??null)?($products[$item['productId']]??null):null;
        if(!$p)throw new InvalidArgumentException('Choose a listed service.');
        $q=$item['quantity']??null;if(!is_int($q)||$q<1||$q>$p['maxQuantity'])throw new InvalidArgumentException('Check the service quantity.');
        $s=$item['configuration']??[];if(!is_array($s)||($s!==[]&&array_is_list($s)))throw new InvalidArgumentException('Check the service options.');
        $managed=array_key_exists('managed',$s)?fcg_order_managed($c,$p,$s['managed'],$date):null;
        if(isset($p['managedOnly'])&&!$managed)throw new InvalidArgumentException('Configure the managed service requirements first.');
        if($managed&&$q!==1)throw new InvalidArgumentException('A managed plan request has one scope. Edit its device or location requirements.');
        if(($managed&&isset($seenProducts[$p['id']]))||isset($managedProducts[$p['id']]))throw new InvalidArgumentException('This managed plan is already in your basket. Edit its requirements instead.');$seenProducts[$p['id']]=true;if($managed)$managedProducts[$p['id']]=true;
        if(in_array($p['engine'],['website','cctv'],true)){
            // Existing estimator is the only source of website / CCTV calculations.
            $estimate=fcg_estimator_calculate($pricing,$p['engine'],$s,$date);$s=$estimate['configuration'];
        }else{
            unset($s['managed']);if($managed&&$p['engine']==='extensions'){if(isset($s['extensions'])&&$s['extensions']!==$managed['configuration']['extensions'])throw new InvalidArgumentException('Check the number of extensions.');$s['extensions']=$managed['configuration']['extensions'];}
            $allowed=$p['service']==='voip'?['extensions'=>[1,1000],'handsets'=>[0,1000],'number'=>['new','existing','port','unsure'],'installation'=>['remote','onsite','unsure']]:[];
            fcg_order_keys($s,array_keys($allowed));foreach($s as $key=>$v){$r=$allowed[$key];if(is_int($r[0])?(!is_int($v)||$v<$r[0]||$v>$r[1]):!in_array($v,$r,true))throw new InvalidArgumentException('Check the selected option.');}
            $amount=fcg_order_current($p,$date)?($p['amountCents']??null):null;
            if($managed&&$managed['configuration']['billing']!==($p['period']??null))$amount=null;
            if($p['engine']==='extensions'){if(!is_int($s['extensions']??null))throw new InvalidArgumentException('Choose the number of extensions.');if($amount!==null)$amount*=intdiv($s['extensions']+9,10);}
            $lines=is_int($amount)?[['id'=>$p['id'],'label'=>$p['name'],'amountCents'=>$amount*$q,'period'=>$p['period'],'quantity'=>$q]]:[];
            $labels=[];foreach($s as $key=>$v)$labels[]=[$key,(string)$v];
            $estimate=['packageLabel'=>$p['name'],'configuration'=>$s,'lines'=>$lines,'custom'=>$lines?[]:[['label'=>fcg_order_current($p,$date)?'Scope and pricing require a custom quotation':'Package pricing requires renewed approval','period'=>$p['period']??'once']],'included'=>$p['includes']??[],'configurationLabels'=>$labels,'vatNotice'=>$p['vat']??$result['vatNotice']];
            if($p['service']==='voip')$estimate['custom'][]=['label'=>'Handsets, connectivity, installation, number requirements, usage charges and any additional service scope: confirm separately','period'=>'once'];
            if($managed){$s['managed']=$managed['configuration'];$estimate['configuration']=$s;$estimate['configurationLabels']=array_merge($estimate['configurationLabels'],$managed['labels']);$estimate['custom'][]=['label'=>$c['managed']['termsNotice'],'period'=>'once'];if($managed['configuration']['billing']==='annual'&&($p['period']??null)!=='annual')$estimate['custom'][]=['label'=>'Annual pricing is not published. A monthly rate is not an annual contract price.','period'=>'annual'];if($managed['configuration']['billing']==='unsure')$estimate['custom'][]=['label'=>'Billing period and price require confirmation.','period'=>'monthly'];}
        }
        $sorted=$s;ksort($sorted);$key=json_encode([$p['id'],$sorted],JSON_THROW_ON_ERROR);if(isset($seen[$key]))throw new InvalidArgumentException('This configuration is already in your basket. Edit its quantity instead.');$seen[$key]=true;
        foreach($estimate['lines'] as $line){if(!is_int($line['amountCents'])||$line['amountCents']<0||!array_key_exists($line['period'],$result['totals']))throw new RuntimeException('Invalid order pricing.');$sum=($result['totals'][$line['period']]??0)+$line['amountCents'];if($sum>9007199254740991)throw new InvalidArgumentException('Order total exceeds the permitted limit.');$result['totals'][$line['period']]=$sum;}
        foreach($estimate['custom'] as $custom)$result['custom'][]=$p['name'].': '.$custom['label'];
        $result['items'][]=array_merge(['productId'=>$p['id'],'quantity'=>$q,'name'=>$p['name'],'classification'=>$p['classification'],'source'=>$p['source'],'terms'=>$p['terms']??''],$estimate);
    }
    return $result;
}
function fcg_order_text($value,string $label,int $max,bool $required=false): string {return fcg_quotation_value($value,['label'=>$label,'maxLength'=>$max,'required'=>$required]);}
function fcg_order_validate($raw,array $c): array {
    if(!is_array($raw))throw new InvalidArgumentException('Please complete your order request.');
    fcg_order_keys($raw,['version','revision','contact','requirements','items','consent','acknowledgement']);
    if(($raw['version']??null)!==1||!is_string($raw['revision']??null))throw new InvalidArgumentException('Refresh the order catalogue.');
    if(($raw['consent']??null)!==true||!is_bool($raw['acknowledgement']??null))throw new InvalidArgumentException('Please agree to contact about this request.');
    $contact=$raw['contact']??null;if(!is_array($contact))throw new InvalidArgumentException('Complete your contact details.');
    $rules=['name'=>100,'company'=>150,'email'=>180,'phone'=>30,'province'=>40,'city'=>120,'customerType'=>15,'existing'=>3];fcg_order_keys($contact,array_keys($rules));$out=[];
    foreach($rules as $key=>$max){$out[$key]=fcg_order_text($contact[$key]??'',ucfirst($key),$max,$key!=='company');if(preg_match('/[\r\n]/',$out[$key]))throw new InvalidArgumentException('Invalid contact detail.');}
    if(!filter_var($out['email'],FILTER_VALIDATE_EMAIL))throw new InvalidArgumentException('Enter a valid email address.');
    if(!preg_match('/^[+0-9() .-]+$/',$out['phone'])||strlen(preg_replace('/\D/','',$out['phone']))<7||strlen(preg_replace('/\D/','',$out['phone']))>15)throw new InvalidArgumentException('Enter a phone number with 7–15 digits.');
    if(!in_array($out['province'],['Gauteng','Western Cape','Eastern Cape','KwaZulu-Natal','Free State','Limpopo','Mpumalanga','North West','Northern Cape'],true)||!in_array($out['customerType'],['Business','Personal'],true)||!in_array($out['existing'],['Yes','No'],true))throw new InvalidArgumentException('Choose the listed customer and location options.');
    $requirements=$raw['requirements']??[];if(!is_array($requirements))throw new InvalidArgumentException('Check your requirements.');
    $limits=['project'=>1500,'domain'=>253,'installation'=>500,'timeframe'=>200,'technical'=>1500,'notes'=>2000];fcg_order_keys($requirements,array_keys($limits));$req=[];foreach($limits as $key=>$max)$req[$key]=fcg_order_text($requirements[$key]??'',ucfirst($key),$max);
    $order=fcg_order_calculate($c,fcg_estimator_pricing(),$raw['items']??null);
    $services=array_map(static fn($i)=>$i['productId'],$order['items']);
    if(array_intersect($services,['website','software','website-maintenance'])&&$req['project']==='')throw new InvalidArgumentException('Describe your website or digital project.');
    foreach($order['items'] as $i)if($i['classification']==='Site Assessment Required'&&$req['installation']==='')throw new InvalidArgumentException('Enter the proposed installation or assessment location.');
    return ['version'=>1,'revision'=>$c['revision'],'contact'=>$out,'requirements'=>$req,'order'=>$order,'consent'=>true,'acknowledgement'=>$raw['acknowledgement'],'name'=>$out['name'],'email'=>$out['email']];
}
// Separate bounded, atomic private receipt ledger. No names, emails, text or basket contents.
function fcg_order_ledger(array $config,callable $operation){
    $base=$config['storage'];if(!is_dir($base)&&!mkdir($base,0700,true)&&!is_dir($base))throw new RuntimeException('Private storage unavailable.');
    $root=str_replace('\\','/',realpath(dirname(__DIR__)));$resolved=str_replace('\\','/',realpath($base));if($resolved===$root||str_starts_with($resolved,$root.'/'))throw new RuntimeException('Order storage must be private.');
    $dir=$base.'/orders';if(is_link($dir))throw new RuntimeException('Invalid order storage.');if(!is_dir($dir)&&!mkdir($dir,0700)&&!is_dir($dir))throw new RuntimeException('Order storage unavailable.');
    foreach(['receipts.json','ledger.lock'] as $name)if(is_link($dir.'/'.$name))throw new RuntimeException('Invalid order storage.');
    $lock=fopen($dir.'/ledger.lock','c+');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Order lock unavailable.');@chmod($dir.'/ledger.lock',0600);
    $temp=null;try{
        $file=$dir.'/receipts.json';clearstatcache(true,$file);if(is_file($file)&&filesize($file)>4000000)throw new RuntimeException('Order storage limit.');
        $state=is_file($file)?json_decode(file_get_contents($file),true,512,JSON_THROW_ON_ERROR):['secret'=>bin2hex(random_bytes(32)),'entries'=>[]];
        if(!is_string($state['secret']??null)||strlen($state['secret'])!==64||!is_array($state['entries']??null))throw new RuntimeException('Invalid order receipts.');
        $pruned=0;foreach($state['entries'] as $key=>$entry)if(($entry['expires']??0)<time()){unset($state['entries'][$key]);$pruned++;}
        $tempsPruned=0;foreach(glob($dir.'/*.tmp')?:[] as $orphan)if(preg_match('/^[a-f0-9]{32}\.tmp$/',basename($orphan))&&!is_link($orphan)&&filemtime($orphan)<time()-3600){if(unlink($orphan))$tempsPruned++;}
        $result=$operation($state,$pruned,$tempsPruned);if(count($state['entries'])>10000)throw new RuntimeException('Order storage limit.');
        $json=json_encode($state,JSON_THROW_ON_ERROR);$temp=$dir.'/'.bin2hex(random_bytes(16)).'.tmp';$f=fopen($temp,'x+b');if(!$f)throw new RuntimeException('Order receipt write failed.');@chmod($temp,0600);
        try{if(fwrite($f,$json)!==strlen($json)||!fflush($f)||(function_exists('fsync')&&!fsync($f)))throw new RuntimeException('Order receipt write failed.');}finally{fclose($f);}
        // Windows scanners can briefly hold a closed file. Retry the same atomic
        // replacement under the lock; never unlink the prior receipt as fallback.
        $committed=false;for($attempt=0;$attempt<6;$attempt++){if(@rename($temp,$file)){$committed=true;break;}usleep(20000*($attempt+1));}
        if(!$committed)throw new RuntimeException('Order receipt commit failed.');$temp=null;return $result;
    }finally{if($temp&&is_file($temp))unlink($temp);flock($lock,LOCK_UN);fclose($lock);}
}
function fcg_order_summary(array $data): array {
    $managed=array_filter($data['order']['items'],static fn($i)=>isset($i['configuration']['managed']));$summary=['Source'=>$managed?'Managed Services / Online Service Ordering':'Online Service Ordering','Pricing revision'=>$data['revision']];foreach($data['contact'] as $key=>$v)$summary[ucfirst($key)]=$v?:'Not supplied';
    foreach($data['order']['items'] as $n=>$i){$s=$i['name'].' × '.$i['quantity']."\n".$i['classification']."\n";foreach($i['lines'] as $l)$s.=$l['label'].': '.fcg_estimator_money($l['amountCents']).' / '.$l['period']."\n";foreach($i['custom'] as $x)$s.='Custom: '.$x['label']."\n";foreach($i['configurationLabels'] as $k=>$v)$s.=(is_array($v)?implode(': ',$v):$k.': '.$v)."\n";$s.='Includes: '.implode('; ',$i['included'])."\nTerms: ".$i['terms'];$summary['Service '.($n+1)]=$s;}
    foreach($data['order']['totals'] as $key=>$v)$summary['Estimated '.$key]=$v===null?'No approved charge selected; any custom scope is pending review':fcg_estimator_money($v).' (known items only)';
    foreach($data['requirements'] as $k=>$v)if($v!=='')$summary[ucfirst($k)]=$v;
    $summary['VAT']=$data['order']['vatNotice'];$summary['Request terms']='You are submitting an order request, not making a payment or placing a confirmed purchase. Future Creative Group will verify pricing, availability, scope and applicable terms before issuing an official quotation or invoice.';if($managed)$summary['Maintenance agreement']='Submission of this request does not activate a maintenance contract. An official service agreement and applicable terms must be reviewed and accepted before service commencement.';return $summary;
}
function fcg_order_email(array $data,string $reference,bool $ack=false): array {
    $managed=array_filter($data['order']['items'],static fn($i)=>isset($i['configuration']['managed']));
    $esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');$rows='';$text='';
    $summary=['Order request reference'=>$reference,'Submitted'=>(new DateTimeImmutable('now',new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d H:i:s T')]+fcg_order_summary($data);
    foreach($summary as $k=>$v){$rows.='<tr><th style="text-align:left;padding:12px;vertical-align:top">'.$esc($k).'</th><td style="padding:12px">'.nl2br($esc($v)).'</td></tr>';$text.=$k.': '.$v."\n\n";}
    $intro=$ack?'Good day '.$data['name'].', thank you for choosing Future Creative Group. We have received your online service order request. Our team will review requirements, pricing and availability before providing an official quotation or invoice. This is an order request acknowledgement and not confirmation of a completed purchase.':'New online service order request for sales review. No payment, provisioning, provider application, appointment or binding purchase has been created.';
    if($managed)$intro=$ack?'Good day '.$data['name'].', thank you for your interest in Future Creative Group managed services. Your request has been received for review. Our team will review your requirements and contact you regarding pricing and an appropriate agreement. No subscription has been activated.':'New managed-service agreement enquiry for sales review. No payment, subscription, contract or appointment has been activated.';
    $subject=$managed?($ack?'Future Creative Group - Managed Services Request Received '.$reference:'MANAGED SERVICE ENQUIRY | '.implode(', ',array_unique(array_map(static fn($i)=>$i['configuration']['managed']['category'],$managed))).' | '.$reference):($ack?'Future Creative Group — Order Request Received '.$reference:'NEW ONLINE ORDER REQUEST | '.$reference.' | '.$data['name']);
    return ['subject'=>$subject,'html'=>'<!doctype html><html lang="en"><body style="background:#eef1f5;color:#142033;font-family:Arial,sans-serif"><div style="max-width:760px;margin:24px auto;background:white;padding:28px;border-top:5px solid #f5a524"><h1>Future Creative Group</h1><p>'.$esc($intro).'</p><table style="width:100%;border-collapse:collapse">'.$rows.'</table><p>IT • Security • Digital Solutions</p></div></body></html>','text'=>$intro."\n\n".$text];
}
function fcg_order_handle(array $config,array $request): void {
    fcg_order_keys($request,['action','kind','csrf','website','data','token','confirmed']);$action=$request['action']??'';if(!in_array($action,['review','submit','status'],true))reply(400,['error'=>'Unknown order action.']);
    $raw=$request['data']??null;$inputHash=hash('sha256',json_encode($raw,JSON_THROW_ON_ERROR));$review=$_SESSION['order_review']??[];
    $reviewValid=is_string($request['token']??null)&&hash_equals($review['token']??'',$request['token'])&&($review['hash']??'')===$inputHash&&($review['expires']??0)>=time();
    if($action==='status'){
        if(!$reviewValid)reply(409,['error'=>'Reopen the reviewed request to check its status. Contact sales before submitting another request.','uncertain'=>true]);$data=$review['data'];
    }else{
        $c=fcg_order_catalogue();if(($raw['revision']??'')!==$c['revision'])reply(409,['error'=>'The catalogue changed. Refresh prices and review your basket again.','reviewRequired'=>true]);
        $data=fcg_order_validate($raw,$c);
        if($action==='review'){
            if(!fcg_assistant_rate($config,'review',20))reply(429,['error'=>'Too many reviews. Please try later.']);
            $token=bin2hex(random_bytes(24));$_SESSION['order_review']=['token'=>$token,'hash'=>$inputHash,'data'=>$data,'expires'=>time()+1800];
            reply(200,['token'=>$token,'summary'=>fcg_order_summary($data),'order'=>$data['order']]);
        }
        if(!$reviewValid||($request['confirmed']??false)!==true)reply(409,['error'=>'Review the current details and confirm before submitting.']);
        if(json_encode($review['data'],JSON_THROW_ON_ERROR)!==json_encode($data,JSON_THROW_ON_ERROR))reply(409,['error'=>'Pricing or configuration changed. Review the request again.','reviewRequired'=>true]);
    }
    $identity=['contact'=>$data['contact'],'requirements'=>$data['requirements'],'items'=>array_map(static fn($i)=>['id'=>$i['productId'],'quantity'=>$i['quantity'],'configuration'=>$i['configuration']],$data['order']['items'])];
    foreach($identity['items'] as &$identityItem)ksort($identityItem['configuration']);unset($identityItem);
    $identity['contact']['email']=strtolower($identity['contact']['email']);$identity['contact']['phone']=preg_replace('/\D/','',$identity['contact']['phone']);
    usort($identity['items'],static fn($a,$b)=>strcmp(json_encode($a),json_encode($b)));$fingerprint=hash('sha256',json_encode($identity,JSON_THROW_ON_ERROR));
    $r=fcg_order_ledger($config,function(&$state)use($fingerprint,$action,$data){$key=hash_hmac('sha256',$fingerprint,$state['secret']);$entry=$state['entries'][$key]??null;if($action==='status')return ['key'=>$key]+($entry??['status'=>'not_attempted']);if($entry&&$entry['status']!=='retryable')return ['key'=>$key]+$entry;if($entry&&($entry['attempts']??0)>=3)return ['key'=>$key,'status'=>'exhausted'];$entry=['status'=>'sending','reference'=>$entry['reference']??'FCG-ORD-'.substr(fcg_booking_today(),0,4).'-'.strtoupper(bin2hex(random_bytes(16))),'attempts'=>($entry['attempts']??0)+1,'expires'=>time()+604800,'revision'=>$data['revision'],'acknowledgement'=>'not_requested'];$state['entries'][$key]=$entry;return ['key'=>$key]+$entry+['reserved'=>true];});
    if($r['status']==='accepted')reply(200,['accepted'=>true,'reference'=>$r['reference'],'status'=>'Order Request Received','duplicate'=>true,'acknowledgement'=>$r['acknowledgement']]);
    if($action==='status'&&in_array($r['status'],['not_attempted','retryable'],true))reply(200,['accepted'=>false,'retryable'=>true,'status'=>$r['status']]);
    if(empty($r['reserved']))reply(409,['error'=>'Submission is not confirmed. Contact sales before submitting another request.','uncertain'=>$r['status']!=='exhausted','retryable'=>false,'reference'=>$r['reference']??null]);
    $update=static function(array $values)use($config,$r){return fcg_order_ledger($config,static function(&$s)use($r,$values){$s['entries'][$r['key']]=array_replace($s['entries'][$r['key']],$values);return true;});};
    if(!fcg_assistant_rate($config,'send',5)){$update(['status'=>'retryable','attempts'=>$r['attempts']-1]);reply(429,['error'=>'Submission limit reached. Try later.','retryable'=>true]);}
    session_write_close();
    try{fcg_assistant_deliver($config,$data,fcg_order_email($data,$r['reference']));}
    catch(FcgQuotationMailFailure $e){$update(['status'=>$e->retryable?'retryable':'unconfirmed']);error_log('FCG order: reference='.$r['reference'].' retryable='.($e->retryable?'yes':'no'));reply(503,['error'=>$e->retryable?'The email service rejected the request. You may retry the same reviewed request.':'We could not confirm submission. Check status before sending again.','retryable'=>$e->retryable,'uncertain'=>!$e->retryable,'reference'=>$r['reference']]);}
    $ack=$data['acknowledgement']&&($config['order_acknowledgement']??true)?'pending':'not_requested';
    try{$update(['status'=>'accepted','acknowledgement'=>$ack]);}catch(Throwable $e){reply(503,['error'=>'The request may have reached sales, but its receipt could not be recorded. Contact sales before submitting again.','uncertain'=>true,'reference'=>$r['reference']]);}
    if($ack==='pending'){
        try{fcg_assistant_deliver($config,['name'=>'Future Creative Group','email'=>$config['from']],fcg_order_email($data,$r['reference'],true),$data['email']);$ack='accepted';}catch(FcgQuotationMailFailure $e){$ack=$e->retryable?'failed':'unconfirmed';}
        try{$update(['acknowledgement'=>$ack]);}catch(Throwable $e){$ack='unknown';}
    }
    reply(200,['accepted'=>true,'reference'=>$r['reference'],'status'=>'Order Request Received','acknowledgement'=>$ack]);
}
