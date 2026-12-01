// Public pricing engine. Integer cents only; no browser-supplied amount is accepted.
let configPromise;
export const getEstimatorConfig=()=>configPromise ||= fetch('/chatbot/estimator-pricing.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Pricing could not load. Please retry or contact our team.');return r.json();}).catch(e=>{configPromise=null;throw e;});
export const todayZA=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const money=cents=>'R'+String(Math.floor(cents/100)).replace(/\B(?=(\d{3})+(?!\d))/g,',')+'.'+String(cents%100).padStart(2,'0');
export const defaults=(c,kind)=>Object.fromEntries(Object.entries(c.fields[kind]||{}).map(([k,r])=>[k,Array.isArray(r.default)?[...r.default]:r.default]));
export function cleanConfiguration(c,kind,input){
 if(!c.fields[kind]||!input||typeof input!=='object'||Array.isArray(input))throw Error('Choose a listed estimator.');
 if(Object.keys(input).some(k=>!Object.hasOwn(c.fields[kind],k)))throw Error('Unrecognised estimator selection.');
 const out={};
 for(const [key,r]of Object.entries(c.fields[kind])){
  const value=input[key]??(r.nullable?null:r.default),ids=r.options?.map(o=>o.id);
  if(r.type==='integer'){if(value===null&&r.nullable){out[key]=null;continue;}if(!Number.isSafeInteger(value)||value<r.min||value>r.max||ids&&!ids.includes(value))throw Error('Please check '+r.label+'.');}
  else if(r.type==='boolean'){if(typeof value!=='boolean')throw Error('Please check '+r.label+'.');}
  else if(r.type==='list'){if(!Array.isArray(value)||value.length>ids.length||value.some(v=>!ids.includes(v)))throw Error('Please check '+r.label+'.');}
  else if(typeof value!=='string'||/[\x00-\x1f\x7f]/.test(value)||r.maxLength&&[...value].length>r.maxLength||ids&&!ids.includes(value))throw Error('Please check '+r.label+'.');
  out[key]=r.type==='list'?[...new Set(value)].sort():typeof value==='string'?value.trim():value;
 }
 if(kind==='website'&&!([...c.website.packageTypes[out.type],'custom'].includes(out.package)))throw Error('Choose a package for this website type.');
 if(kind==='cctv'){
  if(out.system==='ip'&&out.recorderType==='dvr'||out.system==='analogue'&&out.recorderType==='nvr'||out.system==='solar'&&['nvr','dvr'].includes(out.recorderType))throw Error('The recorder type does not match the selected camera system.');
  if(['nvr','dvr'].includes(out.recorderType)&&out.channels<out.cameras)throw Error('Recorder capacity must cover every camera. Choose a larger recorder or a custom configuration.');
 }
 return out;
}
export const current=(p,date)=>p&&p.status==='published'&&p.verifiedOn<=date&&p.reviewAfter>=date&&Number.isSafeInteger(p.amountCents)&&p.amountCents>=0;
export function calculate(c,kind,input,date=todayZA()){
 const s=cleanConfiguration(c,kind,input),lines=[],custom=[],included=[],assessment=[],totals={once:null,monthly:null,annual:null};
 const label=(key,value)=>{const r=c.fields[kind][key];if(r.type==='list')return value.map(v=>r.options.find(o=>o.id===v).label).join(', ')||'None selected';if(r.type==='boolean')return value?'Yes':'No';return r.options?.find(o=>o.id===value)?.label??(value===null?'Not supplied':String(value||'Not supplied'));};
 const unknown=(id,text,period='once')=>{if(!custom.some(x=>x.id===id))custom.push({id,label:text,period});};
 const charge=(id,text,cents,period='once',quantity=1)=>{if(cents===null||cents===undefined){unknown(id,text,period);return;}if(!Number.isSafeInteger(cents)||cents<0||!Number.isSafeInteger(quantity)||quantity<1||!Number.isSafeInteger(cents*quantity))throw Error('Pricing configuration needs review.');const amountCents=cents*quantity;lines.push({id,label:text,amountCents,period,quantity});const sum=(totals[period]??0)+amountCents;if(!Number.isSafeInteger(sum))throw Error('Pricing configuration needs review.');totals[period]=sum;};
 const approval=c.policy.additionalRates,rate=value=>approval?.status==='published'&&approval.verifiedOn<=date&&approval.reviewAfter>=date?value:null;
 let pkg=null;
 if(kind==='website'){
  const w=c.website;pkg=w.packages.find(p=>p.id===s.package);if(!current(pkg,date))pkg=null;
  if(current(pkg,date)){charge('package',pkg.label,pkg.amountCents);included.push(...pkg.includes);}else unknown('package','Base website package — custom quotation required');
  if(pkg?.pageLimit&&s.pages>pkg.pageLimit)charge('pages',`${s.pages-pkg.pageLimit} additional pages beyond ${pkg.pageLimit} included`,rate(w.additionalPageCents),'once',s.pages-pkg.pageLimit);
  else if(pkg&&!pkg.pageLimit&&!pkg.unlimitedPages)unknown('page-scope',`${s.pages} pages — confirm the package page scope`);
  for(const id of s.features)if(!pkg?.features.includes(id))charge('feature-'+id,w.features.find(f=>f.id===id).label,rate(w.featureRates[id]));
  for(const id of ['domain','hosting','email','maintenance'])if(s[id]==='new'||s[id]==='yes'){const r=w.subscriptions[id];charge(id,r.label,rate(r.amountCents),r.period);}
  if(s.timeframe==='urgent')charge('urgency','Urgent delivery — subject to availability and quotation',rate(w.urgencyCents));
 }else{
  const v=c.cctv;const capacity=['nvr','dvr'].includes(s.recorderType)?s.channels:s.cameras;
  pkg=s.system==='solar'?v.solar:!['upgrade'].includes(s.system)&&s.recorderType!=='existing'?v.packages.find(p=>p.capacity>=capacity&&p.capacity>=s.cameras):null;
  if(!current(pkg,date))pkg=null;
  if(current(pkg,date)){charge('package',pkg.label,pkg.amountCents,'once',s.system==='solar'?s.cameras:1);included.push(...pkg.includes);}else unknown('package','Equipment / upgrade configuration — quotation required');
  if(s.system!=='solar')unknown('compatibility','Camera resolution, model and recorder compatibility require technical confirmation');
  const supported=pkg?(s.system==='solar'?['resolution','outdoor','night','human','pan-tilt']:['hd','night']):[];
  for(const id of s.specifications)if(!supported.includes(id))charge('spec-'+id,v.specifications.find(o=>o.id===id).label,rate(v.specificationRates[id]));
  charge('storage',label('storage',s.storage)+' — storage specification to be confirmed',rate(v.storageRates[s.storage]));
  if(s.system==='solar'&&pkg)included.push('Installation is listed with each published solar camera; additional site work is quoted separately.');
  else if(pkg?.installationIncluded)included.push('Standard installation is listed with this package; extra work is quoted separately.');
  else charge('labour','Installation labour',rate(v.installationCents));
  if(pkg?.materialsIncluded&&s.cableMeters===null)included.push('Standard cabling is listed with the package; distance allowance must be confirmed.');
  else if(pkg?.materialsIncluded&&Number.isSafeInteger(pkg.includedCableMeters)&&s.cableMeters!==null){const extra=Math.max(0,s.cableMeters-pkg.includedCableMeters);if(extra)charge('materials',`${extra} m of extra cabling beyond ${pkg.includedCableMeters} m included`,rate(v.materialsCentsPerMeter),'once',extra);else included.push('Requested cable distance is within the approved package allowance.');}
  else charge('materials',s.cableMeters===null?'Cabling / materials — distance to be confirmed':`Cabling / materials for approximately ${s.cableMeters} m — included allowance to be confirmed`,null);
  charge('travel','Travel / site attendance',rate(v.travelCents));
  for(const id of ['cabinet','ups'])if(s[id])charge(id,c.fields.cctv[id].label,rate(v.accessoryRates[id]));
  if(s.monitor!=='none'){const valid=v.monitorVerifiedOn<=date&&v.monitorReviewAfter>=date;charge('monitor',label('monitor',s.monitor),valid?v.monitorRates[s.monitor]:null);}
  if(s.cameras>16)assessment.push('More than 16 cameras');
  if(['warehouse','factory','farm'].includes(s.property))assessment.push('Complex / outdoor property');
  if(s.storeys==='multi')assessment.push('Multi-storey installation');
  if(['high','difficult','unsure'].includes(s.height))assessment.push('Height / access to be assessed');
  if(s.cableMeters===null||s.cableMeters>0)assessment.push('Cable route and included allowance require measurement');
  if(s.network!=='yes'&&s.system==='ip')assessment.push('Network infrastructure to be assessed');
  if(s.power!=='yes'&&s.system!=='solar')assessment.push('Electrical provision to be checked');
  if(['upgrade','unsure'].includes(s.system)||['custom','existing'].includes(s.recorderType))assessment.push('System compatibility / recommendation');
  if(s.assessment)assessment.push('Customer requested an assessment');
 }
 return {kind,configuration:s,packageLabel:current(pkg,date)?pkg.label:'Custom quotation required',lines,custom,included:[...new Set(included)],totals,assessment:[...new Set(assessment)],vatNotice:c.policy.vat.notice,sourceCheckedOn:c.policy.sourceCheckedOn,configurationLabels:Object.entries(s).map(([key,value])=>({label:c.fields[kind][key].label,value:label(key,value)})),retentionNotice:kind==='cctv'?'Retention targets are not guarantees. Capacity depends on camera count, resolution, bitrate, frame rate, compression and recording schedule. Storage and compatibility require technical review.':''};
}
export function estimateSummary(result){
 const lines=[['Estimator',result.kind==='website'?'Website Development':'CCTV Installation'],['Selected package',result.packageLabel],...result.configurationLabels.map(x=>[x.label,x.value]),...result.lines.map(x=>[x.label,`${money(x.amountCents)} ${x.period==='once'?'once-off':x.period==='monthly'?'per month':'per year'}${x.quantity>1?' (quantity '+x.quantity+')':''}`]),['Included in package',result.included.join('\n')||'Package inclusions require confirmation'],['One-time known items',result.totals.once===null?'Quotation required':'From '+money(result.totals.once)],['Monthly known items',result.totals.monthly===null?(result.custom.some(x=>x.period==='monthly')?'Quotation required':'No new monthly charge selected'):money(result.totals.monthly)+' per month'],['Annual known items',result.totals.annual===null?(result.custom.some(x=>x.period==='annual')?'Quotation required':'No new annual charge selected'):money(result.totals.annual)+' per year'],['Items requiring quotation',result.custom.map(x=>x.label+' ('+x.period+')').join('\n')||'Final package scope still requires approval'],['Site assessment',result.assessment.join('; ')||'Team to confirm whether a visit is needed'],['VAT',result.vatNotice]];
 if(result.retentionNotice)lines.push(['Storage / retention notice',result.retentionNotice]);
 return Object.fromEntries(lines);
}
export function quotationAnswers(result){
 const s=result.configuration;
 return result.kind==='website'?{project:s.type==='redesign'?'Redesign':'New website',type:s.type==='ecommerce'?'E-commerce store':['landing','custom'].includes(s.type)?'Custom website':'Business / corporate website',pages:String(s.pages),ecommerce:s.type==='ecommerce'||s.features.includes('store')?'Yes':'No',hosting:s.hosting==='new'?'Yes':'No',email:s.email==='yes'?'Yes':'No',features:result.configurationLabels.find(x=>x.label==='Website features').value}:{property:s.property==='home'?'Residential':s.property==='other'?'Other':'Commercial',job:s.system==='upgrade'?'Upgrade':'New installation',cameras:String(s.cameras),remote:{yes:'Yes',no:'No',unsure:'Not sure'}[s.remote],assessment:result.assessment.length?'Yes':'Not sure'};
}
