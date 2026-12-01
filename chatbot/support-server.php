<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    header('Cache-Control: no-store');
    exit;
}
// Support extends the existing endpoint, private state and PHPMailer transport.
function fcg_support_schema(): array {
    static $schema;return $schema??=json_decode(file_get_contents(__DIR__.'/support.json'),true,512,JSON_THROW_ON_ERROR);
}
function fcg_support_limits(array $c): array {
    $iniBytes=static function($value){$n=(int)$value;return match(strtolower(substr(trim($value),-1))){'g'=>$n*1073741824,'m'=>$n*1048576,'k'=>$n*1024,default=>$n};};
    $max=max(1024,min(4194304,(int)$c['support_upload_max_bytes']));
    foreach(['upload_max_filesize','post_max_size'] as $key){$ini=$iniBytes(ini_get($key));if($ini>0)$max=min($max,max(0,$ini-($key==='post_max_size'?65536:0)));}
    return ['maxFileBytes'=>$max,'maxTotalBytes'=>max($max,min(8388608,(int)$c['support_upload_total_bytes'])),'maxFiles'=>max(1,min(5,(int)$c['support_upload_max_files'])),'retentionMinutes'=>max(5,min(60,(int)$c['support_upload_retention_minutes'])),'imagesAvailable'=>extension_loaded('gd')&&extension_loaded('fileinfo'),'uploadsAvailable'=>extension_loaded('fileinfo')&&filter_var(ini_get('file_uploads'),FILTER_VALIDATE_BOOLEAN)];
}
function fcg_support_dir(array $c): string {
    fcg_assistant_state($c,static fn(&$state)=>null);
    $dir=$c['storage'].'/support-uploads';if(!is_dir($dir)&&!mkdir($dir,0700,true)&&!is_dir($dir))throw new RuntimeException('Private upload storage unavailable.');
    $real=str_replace('\\','/',realpath($dir));$public=str_replace('\\','/',realpath(dirname(__DIR__)));$parent=str_replace('\\','/',realpath($c['storage']));
    if($real!==$parent.'/support-uploads'||$real===$public||str_starts_with($real,$public.'/')||is_link($dir))throw new RuntimeException('Upload storage must be private.');
    return $real;
}
function fcg_support_path(string $dir,string $id): string {
    if(!preg_match('/\A[a-f0-9]{64}\z/',$id))throw new InvalidArgumentException('Invalid attachment.');
    $path=$dir.'/'.$id.'.bin';if(is_link($path))throw new RuntimeException('Invalid upload storage.');return $path;
}
function fcg_support_prune(array $c): array {
    $dir=fcg_support_dir($c);$cutoff=time()-fcg_support_limits($c)['retentionMinutes']*60;$count=0;$bytes=0;$deleted=0;
    foreach(new DirectoryIterator($dir) as $file){if(!$file->isFile()||$file->isLink()||!preg_match('/\A[a-f0-9]{64}\.bin\z/',$file->getFilename()))continue;
        if($file->getMTime()<=$cutoff){if(unlink($file->getPathname()))$deleted++;}else{$count++;$bytes+=$file->getSize();}
    }return ['files'=>$count,'bytes'=>$bytes,'deleted'=>$deleted];
}
function fcg_support_filename(string $name): array {
    if(!preg_match('//u',$name)||strlen($name)>180||preg_match('/[\x00-\x1f\x7f\\\\\/:]/',$name)||preg_match('/\.(?:php\d*|phtml|phar|exe|com|msi|bat|cmd|ps1|js|vbs|html?|svg|zip|rar)(?:\.|$)/i',$name))throw new InvalidArgumentException('Use a simple PDF, JPG, JPEG, PNG or WebP filename.');
    $ext=strtolower(pathinfo($name,PATHINFO_EXTENSION));if(!in_array($ext,['pdf','jpg','jpeg','png','webp'],true))throw new InvalidArgumentException('Only PDF, JPG, JPEG, PNG and WebP attachments are allowed.');
    $name=preg_replace('/[^a-zA-Z0-9._ -]/','-',pathinfo($name,PATHINFO_FILENAME));$name=trim(substr($name,0,100),' .-')?:'support-attachment';return [$name.'.'.$ext,$ext];
}
function fcg_support_file_content(string $raw,string $ext): array {
    $mime=(new finfo(FILEINFO_MIME_TYPE))->buffer($raw);$expected=['pdf'=>'application/pdf','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','png'=>'image/png','webp'=>'image/webp'];
    if($mime!==$expected[$ext])throw new InvalidArgumentException('The attachment contents do not match the file type.');
    if($ext!=='pdf'){
        if(!extension_loaded('gd'))throw new InvalidArgumentException('Image processing is unavailable. Submit without images or contact our team.');
        $size=@getimagesizefromstring($raw);if(!$size||$size[0]<1||$size[1]<1||$size[0]>10000||$size[1]>10000||$size[0]*$size[1]>16000000||($size['mime']??'')!==$mime)throw new InvalidArgumentException('Use a valid image of no more than 16 megapixels.');
        $image=@imagecreatefromstring($raw);if(!$image)throw new InvalidArgumentException('This image could not be validated.');imagealphablending($image,false);imagesavealpha($image,true);
        ob_start();try{if($mime==='image/jpeg')$ok=imagejpeg($image,null,90);elseif($mime==='image/webp')$ok=function_exists('imagewebp')&&imagewebp($image,null,90);else{$ok=imagepng($image,null,6);} $clean=ob_get_contents();}finally{ob_end_clean();imagedestroy($image);}
        if(!$ok||!$clean)throw new InvalidArgumentException('This image could not be processed.');return [$clean,$mime];
    }
    if(!preg_match('/\A%PDF-(?:1\.[0-7]|2\.0)/',$raw)||!preg_match('/%%EOF\s*\z/',$raw))throw new InvalidArgumentException('Use a complete, valid PDF document.');
    // Restrict PDFs to passive documents. This is validation, not an antivirus claim.
    $check=static function(string $bytes){$decoded=preg_replace_callback('/#([a-f0-9]{2})/i',static fn($m)=>chr(hexdec($m[1])),$bytes);if(preg_match('~/(?:JavaScript|JS|OpenAction|AA|Launch|EmbeddedFiles?|Filespec|AcroForm|XFA|RichMedia|Encrypt|ObjStm)\b|<\?(?:php|=)|<script\b~i',$decoded))throw new InvalidArgumentException('Use a flattened PDF without scripts, forms, encryption or embedded files.');};
    $check($raw);$inflated=0;
    if(preg_match_all('/<<(.*?)>>\s*stream\r?\n(.*?)\r?\nendstream/s',$raw,$streams,PREG_SET_ORDER))foreach($streams as $stream){
        if(!str_contains($stream[1],'/Filter'))continue;
        if(preg_match('~/Filter\s*/FlateDecode\b~',$stream[1])){$decoded=@gzuncompress($stream[2],8388608);if($decoded===false)throw new InvalidArgumentException('This PDF compression could not be validated. Please export a flattened copy.');$inflated+=strlen($decoded);if($inflated>16777216)throw new InvalidArgumentException('This PDF is too complex. Please export a smaller flattened copy.');$check($decoded);}
        elseif(!preg_match('~/Filter\s*/DCTDecode\b~',$stream[1]))throw new InvalidArgumentException('Please export a standard flattened PDF or send an image instead.');
    }
    return [$raw,$mime];
}
function fcg_support_upload(array $c): array {
    $limits=fcg_support_limits($c);if(!$limits['uploadsAvailable'])throw new InvalidArgumentException('Uploads are unavailable. Submit without attachments or contact our team.');
    if(count($_FILES)!==1||!isset($_FILES['file'])||is_array($_FILES['file']['name']))throw new InvalidArgumentException('Choose one attachment at a time.');
    $file=$_FILES['file'];if($file['error']!==UPLOAD_ERR_OK)throw new InvalidArgumentException(in_array($file['error'],[UPLOAD_ERR_INI_SIZE,UPLOAD_ERR_FORM_SIZE],true)?'The attachment exceeds the permitted file size.':'The file did not upload completely. Please try again.');
    if(!is_uploaded_file($file['tmp_name'])||$file['size']<1||$file['size']>$limits['maxFileBytes'])throw new InvalidArgumentException('The attachment is empty or exceeds the permitted file size.');
    [$name,$ext]=fcg_support_filename($file['name']);$raw=file_get_contents($file['tmp_name']);if(strlen($raw)!==$file['size'])throw new InvalidArgumentException('The upload could not be read.');
    [$content,$mime]=fcg_support_file_content($raw,$ext);if(strlen($content)>$limits['maxFileBytes'])throw new InvalidArgumentException('The processed image exceeds the permitted size. Please resize it.');
    $dir=fcg_support_dir($c);$stats=fcg_support_prune($c);$sha=hash('sha256',$content);$owned=[];
    foreach($_SESSION['support_uploads']??[] as $token=>$entry)if($entry['expires']>time()&&is_file(fcg_support_path($dir,$entry['id']))){if($entry['sha256']===$sha&&$entry['name']===$name)return ['token'=>$token]+array_intersect_key($entry,array_flip(['name','bytes','mime','expires']));$owned[]=$entry;}
    if(count($owned)>=$limits['maxFiles']||array_sum(array_column($owned,'bytes'))+strlen($content)>$limits['maxTotalBytes'])throw new InvalidArgumentException('Attachment count or combined-size limit reached. Remove a file first.');
    $lock=fopen($dir.'/.lock','c+');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Upload storage unavailable.');
    try{$stats=fcg_support_prune($c);if($stats['files']>=500||$stats['bytes']+strlen($content)>104857600)throw new InvalidArgumentException('Attachment storage is busy. Submit without files or try later.');
        $token=bin2hex(random_bytes(32));$id=bin2hex(random_bytes(32));$path=fcg_support_path($dir,$id);$handle=fopen($path,'xb');if(!$handle)throw new RuntimeException('Upload storage unavailable.');try{chmod($path,0600);if(fwrite($handle,$content)!==strlen($content))throw new RuntimeException('Upload storage unavailable.');}finally{fclose($handle);}
    }finally{flock($lock,LOCK_UN);fclose($lock);}
    $_SESSION['support_uploads'][$token]=['id'=>$id,'name'=>$name,'mime'=>$mime,'bytes'=>strlen($content),'sha256'=>$sha,'expires'=>time()+$limits['retentionMinutes']*60];
    return ['token'=>$token]+array_intersect_key($_SESSION['support_uploads'][$token],array_flip(['name','bytes','mime','expires']));
}
function fcg_support_remove_upload(array $c,$token): void {
    if(!is_string($token)||!isset($_SESSION['support_uploads'][$token]))throw new InvalidArgumentException('That attachment is unavailable in this session.');
    $path=fcg_support_path(fcg_support_dir($c),$_SESSION['support_uploads'][$token]['id']);if(is_file($path)&&!unlink($path))throw new RuntimeException('Attachment removal failed.');unset($_SESSION['support_uploads'][$token],$_SESSION['support_review']);
}
function fcg_support_validate($input,bool $statusOnly=false): array {
    $schema=fcg_support_schema();if(!is_array($input)||($input['version']??null)!==1||array_diff(array_keys($input),array_merge(array_keys($schema['fields']),['version','uploads','acknowledgement','consent'])))throw new InvalidArgumentException('Please refresh the support form and check your details.');
    $data=['version'=>1];foreach($schema['fields'] as $key=>$rules){if($key==='category')$rules['options']=$schema['categories'];$data[$key]=fcg_quotation_value($input[$key]??'',$rules);}
    foreach(['name','company','email','phone'] as $key)if(preg_match('/[\r\n]/',$data[$key]))throw new InvalidArgumentException('Please check your contact details.');
    if(!filter_var($data['email'],FILTER_VALIDATE_EMAIL))throw new InvalidArgumentException('Please enter a valid email address.');
    $phone=fcg_quotation_schema()['common']['phone'];$count=strlen(preg_replace('/\D/','',$data['phone']));if(!preg_match('/^'.$phone['pattern'].'$/',$data['phone'])||$count<$phone['minDigits']||$count>$phone['maxDigits'])throw new InvalidArgumentException('Please enter a valid phone number with 7 to 15 digits.');
    if(!preg_match('/\A[1-9][0-9]{0,3}\z/',$data['devices']))throw new InvalidArgumentException('Enter 1 to 9999 affected devices.');
    if(($input['consent']??null)!==true)throw new InvalidArgumentException('Please confirm contact consent. This does not authorise remote access.');$data['consent']=true;
    if(!is_bool($input['acknowledgement']??null))throw new InvalidArgumentException('Please check the acknowledgement preference.');$data['acknowledgement']=$input['acknowledgement'];
    $tokens=$input['uploads']??[];$c=fcg_assistant_config();$limits=fcg_support_limits($c);if(!is_array($tokens)||!array_is_list($tokens)||count($tokens)>$limits['maxFiles']||count(array_unique($tokens,SORT_REGULAR))!==count($tokens))throw new InvalidArgumentException('Please check the attachment list.');
    $data['attachments']=[];foreach($tokens as $token){if(!is_string($token)||!preg_match('/\A[a-f0-9]{64}\z/',$token)||!isset($_SESSION['support_uploads'][$token]))throw new InvalidArgumentException('An attachment is unavailable in this session. Please attach it again.');$entry=$_SESSION['support_uploads'][$token];if(!$statusOnly&&$entry['expires']<=time())throw new InvalidArgumentException('An attachment expired. Remove it and choose the file again.');$data['attachments'][]=array_intersect_key($entry,array_flip(['id','name','mime','bytes','sha256']));}
    if(array_sum(array_column($data['attachments'],'bytes'))>$limits['maxTotalBytes'])throw new InvalidArgumentException('The attachments exceed the combined-size limit.');
    usort($data['attachments'],static fn($a,$b)=>strcmp($a['id'],$b['id']));return $data;
}
function fcg_support_summary(array $data): array {
    $summary=[];foreach(fcg_support_schema()['fields'] as $key=>$rules)$summary[$key==='urgency'?'Priority':$rules['label']]=$data[$key]?:'Not supplied';
    $summary['Attachments']=$data['attachments']?implode("\n",array_map(static fn($x)=>$x['name'].' ('.number_format($x['bytes']/1024,1).' KB)',$data['attachments'])):'None';
    $summary['Contact consent']='Yes — contact about this request only; no remote-access consent';$summary['Customer acknowledgement']=$data['acknowledgement']?'Requested':'Not requested';$summary['Source']='Remote Support Centre';return $summary;
}
function fcg_support_recipient(array $c): string {
    $email=trim((string)($c['support_recipient']??''));if($email==='')$email='sales@futurecreativegroup.co.za';if(!filter_var($email,FILTER_VALIDATE_EMAIL)||preg_match('/[\r\n]/',$email))throw new RuntimeException('Support recipient not configured.');return $email;
}
function fcg_support_email(array $data,string $reference,bool $ack=false): array {
    $esc=static fn($value)=>htmlspecialchars($value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');$brand='<div style="max-width:740px;margin:24px auto;background:white"><header style="padding:28px;background:#0a2030;border-top:5px solid #0c94b7;color:white"><h1 style="font-size:22px">Future Creative Group</h1><p>IT · Security · Digital Solutions</p></header><div style="padding:24px">';
    if($ack){$text='Good day '.$data['name'].",\n\nThank you for contacting Future Creative Group.\n\nYour IT support request has been received.\n\nReference: ".$reference."\nSupport Category: ".$data['category']."\n\nOur technical team will review your request and contact you regarding the next steps.\n\nKind regards,\nFuture Creative Group Pty Ltd\nIT · Security · Digital Solutions";return ['subject'=>'Future Creative Group — Support Request Received','text'=>$text,'html'=>'<!doctype html><html lang="en"><body style="background:#f1f4f7;color:#142033;font-family:Arial,sans-serif">'.$brand.'<p>'.nl2br($esc($text)).'</p></div></div></body></html>'];}
    $summary=['Support reference'=>$reference,'Submitted'=>(new DateTimeImmutable('now',new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d H:i:s T')]+fcg_support_summary($data);$rows='';$plain="FUTURE CREATIVE GROUP — REMOTE SUPPORT REQUEST\n\n";
    foreach($summary as $label=>$value){$plain.=$label.': '.$value."\n\n";$rows.='<tr><th style="text-align:left;vertical-align:top;padding:12px;border-bottom:1px solid #ddd;width:35%">'.$esc($label).'</th><td style="padding:12px;border-bottom:1px solid #ddd">'.nl2br($esc($value)).'</td></tr>';}
    return ['subject'=>'NEW IT SUPPORT REQUEST | '.explode(' — ',$data['urgency'])[0].' | '.$data['name'],'text'=>$plain,'html'=>'<!doctype html><html lang="en"><body style="background:#f1f4f7;color:#142033;font-family:Arial,sans-serif">'.$brand.'<h2 style="font-size:18px">REMOTE SUPPORT REQUEST</h2><table style="width:100%;border-collapse:collapse">'.$rows.'</table><p style="font-size:12px">This request does not authorise remote access. Verify the customer, agree scope and any charges, and obtain separate informed consent for each session. Treat attachments as untrusted documents and open them using maintained security software.</p></div></div></body></html>'];
}
function fcg_support_attachment_content(array $c,array $data): array {
    if(!$data['attachments'])return [];$dir=fcg_support_dir($c);$attachments=[];
    foreach($data['attachments'] as $file){$path=fcg_support_path($dir,$file['id']);if(!is_file($path)||filemtime($path)<=time()-fcg_support_limits($c)['retentionMinutes']*60)throw new FcgQuotationMailFailure(true);$content=file_get_contents($path);if(strlen($content)!==$file['bytes']||!hash_equals($file['sha256'],hash('sha256',$content)))throw new FcgQuotationMailFailure(true);$attachments[]=['name'=>$file['name'],'mime'=>$file['mime'],'content'=>$content];}return $attachments;
}
function fcg_support_delete_accepted(array $c,array $data): void {
    if(!$data['attachments'])return;$dir=fcg_support_dir($c);foreach($data['attachments'] as $file){$path=fcg_support_path($dir,$file['id']);if(is_file($path))unlink($path);}
}
