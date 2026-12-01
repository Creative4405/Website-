<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    header('Cache-Control: no-store');
    exit;
}
// The quotation endpoint is the only HTTP submission handler. This file only
// validates public selections and recalculates them from company configuration.
function fcg_estimator_pricing(): array {
    return json_decode(file_get_contents(__DIR__.'/estimator-pricing.json'),true,512,JSON_THROW_ON_ERROR);
}
function fcg_estimator_clean(array $c,string $kind,$input): array {
    if(!isset($c['fields'][$kind])||!is_array($input)||array_is_list($input))throw new InvalidArgumentException('Choose a listed estimator.');
    if(array_diff(array_keys($input),array_keys($c['fields'][$kind])))throw new InvalidArgumentException('Unrecognised estimator selection.');
    $out=[];
    foreach($c['fields'][$kind] as $key=>$r){
        $value=$input[$key]??(!empty($r['nullable'])?null:$r['default']);$ids=isset($r['options'])?array_column($r['options'],'id'):null;$valid=true;
        if($r['type']==='integer'){
            if($value===null&&!empty($r['nullable'])){$out[$key]=null;continue;}
            $valid=is_int($value)&&$value>=$r['min']&&$value<=$r['max']&&($ids===null||in_array($value,$ids,true));
        }elseif($r['type']==='boolean')$valid=is_bool($value);
        elseif($r['type']==='list'){
            $valid=is_array($value)&&array_is_list($value)&&count($value)<=count($ids);
            if($valid)foreach($value as $v)if(!is_string($v)||!in_array($v,$ids,true)){$valid=false;break;}
        }else $valid=is_string($value)&&preg_match('//u',$value)&&!preg_match('/[\x00-\x1f\x7f]/',$value)&&(!isset($r['maxLength'])||preg_match_all('/./us',$value)<=$r['maxLength'])&&($ids===null||in_array($value,$ids,true));
        if(!$valid)throw new InvalidArgumentException('Please check '.$r['label'].'.');
        if($r['type']==='list'){$value=array_values(array_unique($value));sort($value,SORT_STRING);}
        $out[$key]=is_string($value)?trim($value):$value;
    }
    if($kind==='website'&&!in_array($out['package'],array_merge($c['website']['packageTypes'][$out['type']],['custom']),true))throw new InvalidArgumentException('Choose a package for this website type.');
    if($kind==='cctv'){
        if(($out['system']==='ip'&&$out['recorderType']==='dvr')||($out['system']==='analogue'&&$out['recorderType']==='nvr')||($out['system']==='solar'&&in_array($out['recorderType'],['nvr','dvr'],true)))throw new InvalidArgumentException('The recorder type does not match the selected camera system.');
        if(in_array($out['recorderType'],['nvr','dvr'],true)&&$out['channels']<$out['cameras'])throw new InvalidArgumentException('Recorder capacity must cover every camera. Choose a larger recorder or a custom configuration.');
    }
    return $out;
}
function fcg_estimator_current(?array $p,string $date): bool {
    return $p&&$p['status']==='published'&&$p['verifiedOn']<=$date&&$p['reviewAfter']>=$date&&is_int($p['amountCents'])&&$p['amountCents']>=0;
}
function fcg_estimator_calculate(array $c,string $kind,$input,?string $date=null): array {
    $date??=(new DateTimeImmutable('now',new DateTimeZone('Africa/Johannesburg')))->format('Y-m-d');
    $s=fcg_estimator_clean($c,$kind,$input);$lines=[];$custom=[];$included=[];$assessment=[];$totals=['once'=>null,'monthly'=>null,'annual'=>null];
    $label=static function($key,$value)use($c,$kind){$r=$c['fields'][$kind][$key];$map=array_column($r['options']??[],null,'id');if($r['type']==='list')return $value?implode(', ',array_map(static fn($id)=>$map[$id]['label'],$value)):'None selected';if($r['type']==='boolean')return $value?'Yes':'No';return $map[$value??'']['label']??($value===null||$value===''?'Not supplied':(string)$value);};
    $unknown=static function($id,$text,$period='once')use(&$custom){foreach($custom as $x)if($x['id']===$id)return;$custom[]=['id'=>$id,'label'=>$text,'period'=>$period];};
    $charge=static function($id,$text,$cents,$period='once',$quantity=1)use(&$lines,&$totals,$unknown){if($cents===null){$unknown($id,$text,$period);return;}if(!is_int($cents)||$cents<0||!is_int($quantity)||$quantity<1||$cents>intdiv(9007199254740991,$quantity))throw new InvalidArgumentException('Pricing configuration needs review.');$amount=$cents*$quantity;$lines[]=['id'=>$id,'label'=>$text,'amountCents'=>$amount,'period'=>$period,'quantity'=>$quantity];$sum=($totals[$period]??0)+$amount;if($sum>9007199254740991)throw new InvalidArgumentException('Pricing configuration needs review.');$totals[$period]=$sum;};
    $approval=$c['policy']['additionalRates']??[];$rate=static fn($value)=>($approval['status']??null)==='published'&&($approval['verifiedOn']??'9999')<=$date&&($approval['reviewAfter']??'0000')>=$date?$value:null;
    $pkg=null;
    if($kind==='website'){
        $w=$c['website'];foreach($w['packages'] as $p)if($p['id']===$s['package'])$pkg=$p;if(!fcg_estimator_current($pkg,$date))$pkg=null;
        if(fcg_estimator_current($pkg,$date)){$charge('package',$pkg['label'],$pkg['amountCents']);$included=$pkg['includes'];}else $unknown('package','Base website package — custom quotation required');
        if(!empty($pkg['pageLimit'])&&$s['pages']>$pkg['pageLimit'])$charge('pages',($s['pages']-$pkg['pageLimit']).' additional pages beyond '.$pkg['pageLimit'].' included',$rate($w['additionalPageCents']),'once',$s['pages']-$pkg['pageLimit']);
        elseif($pkg&&!$pkg['pageLimit']&&!$pkg['unlimitedPages'])$unknown('page-scope',$s['pages'].' pages — confirm the package page scope');
        $features=array_column($w['features'],null,'id');foreach($s['features'] as $id)if(!in_array($id,$pkg['features']??[],true))$charge('feature-'.$id,$features[$id]['label'],$rate($w['featureRates'][$id]??null));
        foreach(['domain','hosting','email','maintenance'] as $id)if(in_array($s[$id],['new','yes'],true)){$r=$w['subscriptions'][$id];$charge($id,$r['label'],$rate($r['amountCents']),$r['period']);}
        if($s['timeframe']==='urgent')$charge('urgency','Urgent delivery — subject to availability and quotation',$rate($w['urgencyCents']));
    }else{
        $v=$c['cctv'];$capacity=in_array($s['recorderType'],['nvr','dvr'],true)?$s['channels']:$s['cameras'];
        if($s['system']==='solar')$pkg=$v['solar'];elseif($s['system']!=='upgrade'&&$s['recorderType']!=='existing')foreach($v['packages'] as $p)if($p['capacity']>=$capacity&&$p['capacity']>=$s['cameras']){$pkg=$p;break;}
        if(!fcg_estimator_current($pkg,$date))$pkg=null;
        if(fcg_estimator_current($pkg,$date)){$charge('package',$pkg['label'],$pkg['amountCents'],'once',$s['system']==='solar'?$s['cameras']:1);$included=$pkg['includes'];}else $unknown('package','Equipment / upgrade configuration — quotation required');
        if($s['system']!=='solar')$unknown('compatibility','Camera resolution, model and recorder compatibility require technical confirmation');
        $supported=$pkg?($s['system']==='solar'?['resolution','outdoor','night','human','pan-tilt']:['hd','night']):[];$specs=array_column($v['specifications'],null,'id');
        foreach($s['specifications'] as $id)if(!in_array($id,$supported,true))$charge('spec-'.$id,$specs[$id]['label'],$rate($v['specificationRates'][$id]??null));
        $charge('storage',$label('storage',$s['storage']).' — storage specification to be confirmed',$rate($v['storageRates'][$s['storage']]??null));
        if($s['system']==='solar'&&$pkg)$included[]='Installation is listed with each published solar camera; additional site work is quoted separately.';
        elseif(!empty($pkg['installationIncluded']))$included[]='Standard installation is listed with this package; extra work is quoted separately.';
        else $charge('labour','Installation labour',$rate($v['installationCents']));
        if(!empty($pkg['materialsIncluded'])&&$s['cableMeters']===null)$included[]='Standard cabling is listed with the package; distance allowance must be confirmed.';
        elseif(!empty($pkg['materialsIncluded'])&&is_int($pkg['includedCableMeters']??null)&&$s['cableMeters']!==null){$extra=max(0,$s['cableMeters']-$pkg['includedCableMeters']);if($extra)$charge('materials',$extra.' m of extra cabling beyond '.$pkg['includedCableMeters'].' m included',$rate($v['materialsCentsPerMeter']??null),'once',$extra);else $included[]='Requested cable distance is within the approved package allowance.';}
        else $charge('materials',$s['cableMeters']===null?'Cabling / materials — distance to be confirmed':'Cabling / materials for approximately '.$s['cableMeters'].' m — included allowance to be confirmed',null);
        $charge('travel','Travel / site attendance',$rate($v['travelCents']));
        foreach(['cabinet','ups'] as $id)if($s[$id])$charge($id,$c['fields']['cctv'][$id]['label'],$rate($v['accessoryRates'][$id]??null));
        if($s['monitor']!=='none')$charge('monitor',$label('monitor',$s['monitor']),$v['monitorVerifiedOn']<=$date&&$v['monitorReviewAfter']>=$date?($v['monitorRates'][$s['monitor']]??null):null);
        if($s['cameras']>16)$assessment[]='More than 16 cameras';
        if(in_array($s['property'],['warehouse','factory','farm'],true))$assessment[]='Complex / outdoor property';
        if($s['storeys']==='multi')$assessment[]='Multi-storey installation';
        if(in_array($s['height'],['high','difficult','unsure'],true))$assessment[]='Height / access to be assessed';
        if($s['cableMeters']===null||$s['cableMeters']>0)$assessment[]='Cable route and included allowance require measurement';
        if($s['network']!=='yes'&&$s['system']==='ip')$assessment[]='Network infrastructure to be assessed';
        if($s['power']!=='yes'&&$s['system']!=='solar')$assessment[]='Electrical provision to be checked';
        if(in_array($s['system'],['upgrade','unsure'],true)||in_array($s['recorderType'],['custom','existing'],true))$assessment[]='System compatibility / recommendation';
        if($s['assessment'])$assessment[]='Customer requested an assessment';
    }
    $labels=[];foreach($s as $key=>$value)$labels[]=['label'=>$c['fields'][$kind][$key]['label'],'value'=>$label($key,$value)];
    return ['kind'=>$kind,'configuration'=>$s,'packageLabel'=>fcg_estimator_current($pkg,$date)?$pkg['label']:'Custom quotation required','lines'=>$lines,'custom'=>$custom,'included'=>array_values(array_unique($included)),'totals'=>$totals,'assessment'=>array_values(array_unique($assessment)),'vatNotice'=>$c['policy']['vat']['notice'],'sourceCheckedOn'=>$c['policy']['sourceCheckedOn'],'configurationLabels'=>$labels,'retentionNotice'=>$kind==='cctv'?'Retention targets are not guarantees. Capacity depends on camera count, resolution, bitrate, frame rate, compression and recording schedule. Storage and compatibility require technical review.':''];
}
function fcg_estimator_money(int $cents): string {return 'R'.preg_replace('/\B(?=(\d{3})+(?!\d))/',',',(string)intdiv($cents,100)).'.'.str_pad((string)($cents%100),2,'0',STR_PAD_LEFT);}
function fcg_estimator_summary(array $r): array {
    $out=['Estimator'=>$r['kind']==='website'?'Website Development':'CCTV Installation','Selected package'=>$r['packageLabel']];
    foreach($r['configurationLabels'] as $x)$out[$x['label']]=$x['value'];
    foreach($r['lines'] as $x)$out[$x['label']]=fcg_estimator_money($x['amountCents']).' '.['once'=>'once-off','monthly'=>'per month','annual'=>'per year'][$x['period']].($x['quantity']>1?' (quantity '.$x['quantity'].')':'');
    $out['Included in package']=implode("\n",$r['included'])?:'Package inclusions require confirmation';
    foreach(['once'=>'One-time known items','monthly'=>'Monthly known items','annual'=>'Annual known items'] as $period=>$label){$unknown=(bool)array_filter($r['custom'],static fn($x)=>$x['period']===$period);$out[$label]=$r['totals'][$period]===null?($period==='once'||$unknown?'Quotation required':'No new '.$period.' charge selected'):($period==='once'?'From ':'').fcg_estimator_money($r['totals'][$period]).($period==='monthly'?' per month':($period==='annual'?' per year':''));}
    $out['Items requiring quotation']=implode("\n",array_map(static fn($x)=>$x['label'].' ('.$x['period'].')',$r['custom']))?:'Final package scope still requires approval';
    $out['Site assessment']=implode('; ',$r['assessment'])?:'Team to confirm whether a visit is needed';$out['VAT']=$r['vatNotice'];if($r['retentionNotice'])$out['Storage / retention notice']=$r['retentionNotice'];
    $out['Pricing note']='This estimate was generated from customer-selected options and requires sales review before an official quotation is issued.';return $out;
}
function fcg_estimator_answers(array $r): array {
    $s=$r['configuration'];
    if($r['kind']==='website'){
        $features='None selected';foreach($r['configurationLabels'] as $x)if($x['label']==='Website features')$features=$x['value'];
        return ['project'=>$s['type']==='redesign'?'Redesign':'New website','type'=>$s['type']==='ecommerce'?'E-commerce store':(in_array($s['type'],['landing','custom'],true)?'Custom website':'Business / corporate website'),'pages'=>(string)$s['pages'],'ecommerce'=>$s['type']==='ecommerce'||in_array('store',$s['features'],true)?'Yes':'No','hosting'=>$s['hosting']==='new'?'Yes':'No','email'=>$s['email']==='yes'?'Yes':'No','features'=>$features];
    }
    return ['property'=>$s['property']==='home'?'Residential':($s['property']==='other'?'Other':'Commercial'),'job'=>$s['system']==='upgrade'?'Upgrade':'New installation','cameras'=>(string)$s['cameras'],'remote'=>['yes'=>'Yes','no'=>'No','unsure'=>'Not sure'][$s['remote']],'assessment'=>$r['assessment']?'Yes':'Not sure'];
}
function fcg_estimator_attach($raw,array $data,bool $statusOnly=false,string $mode='quotation'): array {
    if(!is_array($raw)||array_diff(array_keys($raw),['version','kind','configuration'])||($raw['version']??null)!==1||!in_array($raw['kind']??null,['website','cctv'],true))throw new InvalidArgumentException('Please reopen the estimator and review your selections.');
    $kind=$raw['kind'];$service=$kind==='website'?'website':'security';
    if(!in_array($service,$data['services'],true)||($mode==='booking'&&$kind!=='cctv'))throw new InvalidArgumentException('The estimator does not match the requested service.');
    $c=fcg_estimator_pricing();$configuration=fcg_estimator_clean($c,$kind,$raw['configuration']??null);
    $saved=$_SESSION[$mode==='booking'?'booking_review':'review']['estimator']??null;
    // A status check must still identify an already-attempted request when the
    // public price file changes. Only the server's reviewed snapshot is reused.
    if($statusOnly&&is_array($saved)&&$saved['kind']===$kind&&$saved['configuration']===$configuration)$context=$saved;
    else $context=['version'=>1,'kind'=>$kind,'configuration'=>$configuration,'pricingVersion'=>hash_file('sha256',__DIR__.'/estimator-pricing.json'),'estimate'=>fcg_estimator_calculate($c,$kind,$configuration)];
    if($mode==='quotation'){
        foreach(fcg_estimator_answers($context['estimate']) as $key=>$value)if(($data['answers'][$service][$key]??'')!==$value)throw new InvalidArgumentException('Use Edit estimate configuration to change the estimator-controlled service answers.');
        if($kind==='cctv'&&$data['location']!==$configuration['city'])throw new InvalidArgumentException('Please confirm the installation location in the estimator.');
    }
    return $context;
}
