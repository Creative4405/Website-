import {addEstimatorToOrder} from './order-handover.mjs?v=20261020-managed1';
import {getEstimatorConfig,defaults,calculate,cleanConfiguration,money,estimateSummary,current,todayZA} from '/chatbot/estimator.mjs?v=20261019-reviews1';
import {takeEstimatorEdit,quoteFromEstimator,bookingFromEstimator} from './estimator-handover.mjs?v=20261020-managed1';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const root=document.getElementById('estimator-app'),status=document.getElementById('estimator-loading');
const notices={website:'This is an estimated price only, not a final quotation. Final pricing will depend on project requirements, scope, content, integrations and approval by Future Creative Group.',cctv:'CCTV installation pricing is indicative and subject to site assessment, equipment availability, cabling distances, installation complexity and final technical specifications. This estimate is not a binding quotation.'};
async function mount(){
 const c=await getEstimatorConfig(),params=new URLSearchParams(location.search),retained=takeEstimatorEdit();
 let kind=retained?.estimator?.kind||(['website','cctv'].includes(params.get('type'))?params.get('type'):'website'),step=0,busy=false,result;
 const states={website:defaults(c,'website'),cctv:defaults(c,'cctv')};
 if(retained?.estimator)states[kind]=cleanConfiguration(c,kind,retained.estimator.configuration);
 else{
  const pkg=params.get('package');if(pkg){const type=Object.keys(c.website.packageTypes).find(type=>c.website.packageTypes[type].includes(pkg));if(kind==='website'&&type){states.website.type=type;states.website.package=pkg;}if(kind==='cctv'&&c.cctv.packages.some(p=>p.id===pkg)){states.cctv.cameras=Number(pkg);states.cctv.channels=Number(pkg);}}
  const count=Number(params.get('cameras'));if(kind==='cctv'&&Number.isInteger(count)&&count>=1&&count<=256){states.cctv.cameras=count;states.cctv.channels=[4,8,16,32,64].find(n=>n>=count)||64;}
 }
 root.hidden=false;status.hidden=true;
 const orderButton=document.createElement('button');orderButton.type='button';orderButton.className='hp-button hp-button--quiet';orderButton.id='estimator-order';orderButton.textContent='Add to Order Request';document.getElementById('estimator-actions').prepend(orderButton);orderButton.onclick=()=>{try{const calculated=calculate(c,kind,states[kind]);addEstimatorToOrder({version:1,kind,configuration:calculated.configuration});}catch(e){showError(e.message);}};
 const picker=[...document.querySelectorAll('[data-estimator-kind]')],progress=document.getElementById('estimator-progress'),counter=document.getElementById('estimator-counter'),steps=document.getElementById('estimator-steps'),fields=document.getElementById('estimator-fields'),error=document.getElementById('estimator-error'),heading=document.getElementById('estimator-step-title'),summary=document.getElementById('estimator-summary'),total=document.getElementById('estimator-total'),detail=document.getElementById('estimator-breakdown'),prev=document.getElementById('estimator-prev'),next=document.getElementById('estimator-next'),actions=document.getElementById('estimator-actions'),quote=document.getElementById('estimator-quote'),book=document.getElementById('estimator-book'),reset=document.getElementById('estimator-reset'),resultNode=document.getElementById('estimator-result'),context=document.getElementById('estimator-context');
 if(matchMedia('(max-width:760px)').matches)summary.open=false;
 if(retained){context.hidden=false;context.textContent='Your quotation details are preserved in this tab while you edit. Return to the quotation form to review and confirm; nothing has been sent.';}
 const showError=text=>{error.textContent=text;error.hidden=false;};
 const dl=(items)=>{const d=el('dl','es-breakdown');for(const [key,value]of Object.entries(items)){d.append(el('dt','',key),el('dd','',value));}return d;};
 function updateSummary(){
  error.hidden=true;
  try{result=calculate(c,kind,states[kind]);}
  catch(e){result=null;total.textContent='Check your selections';detail.replaceChildren(el('p','es-warning',e.message));showError(e.message);quote.disabled=true;return;}
  total.textContent=result.totals.once===null?'Custom quotation required':'From '+money(result.totals.once);
  detail.replaceChildren(el('p','es-package-name',result.packageLabel));
  detail.append(el('p','es-small',result.custom.length?'Known one-time items only. The complete configuration needs a personalised quotation.':'Indicative package starting price; final scope requires approval.'));
  for(const line of result.lines){const row=el('div','es-price-line');row.append(el('span','',line.label+(line.quantity>1?' × '+line.quantity:'')),el('strong','',money(line.amountCents)+(line.period==='monthly'?' / month':line.period==='annual'?' / year':'')));detail.append(row);}
  const periodic={};for(const [period,label]of [['monthly','Monthly charges'],['annual','Annual charges']])periodic[label]=result.totals[period]!==null?money(result.totals[period])+(period==='monthly'?' / month':' / year'):result.custom.some(x=>x.period===period)?'Custom quotation required':'No new charge selected';detail.append(dl(periodic));
  const incl=el('details','es-inclusions'),inclList=el('ul');incl.append(el('summary','','Package inclusions'));result.included.forEach(text=>inclList.append(el('li','',text)));if(!result.included.length)inclList.append(el('li','','Package scope requires quotation.'));incl.append(inclList);detail.append(incl);
  if(result.custom.length){detail.append(el('h3','','To be quoted separately'));const list=el('ul','es-custom-list');result.custom.forEach(x=>list.append(el('li','',x.label+(x.period==='monthly'?' — monthly':x.period==='annual'?' — annual':''))));detail.append(list);}
  detail.append(el('p','es-small',result.vatNotice));
  document.getElementById('estimator-disclaimer').textContent=notices[kind];quote.disabled=false;
  if(step===c.steps[kind].length-1)renderResult();
 }
 function renderResult(){
  resultNode.replaceChildren();if(!result)return;const data=estimateSummary(result);resultNode.append(dl(data),el('p','es-disclaimer',notices[kind]));
 }
 function setPackageOptions(){
  const select=fields.querySelector('[name="package"]');if(!select)return;
  const ids=[...c.website.packageTypes[states.website.type],'custom'];select.replaceChildren(...c.fields.website.package.options.filter(o=>ids.includes(o.id)).map(o=>new Option(o.label,o.id)));select.value=states.website.package;
 }
 function refreshIncluded(){
  if(kind!=='website')return;
  const pkg=c.website.packages.find(p=>p.id===states.website.package),included=current(pkg,todayZA())?pkg.features:[];
  for(const check of fields.querySelectorAll('[name="features"]')){check.disabled=included.includes(check.value);check.checked=check.disabled||states.website.features.includes(check.value);check.closest('label').querySelector('small').textContent=check.disabled?'Included in base package':c.website.featureRates[check.value]===null?'Custom quotation required':'Configured optional feature';}
 }
 function change(key,value){
  states[kind][key]=value;
  if(kind==='website'&&key==='type'&&!c.website.packageTypes[value].includes(states.website.package)){states.website.package=c.website.packageTypes[value][0]||'custom';setPackageOptions();}
  if(kind==='cctv'&&(key==='system'||key==='cameras')){
   if(key==='system')states.cctv.recorderType={ip:'nvr',analogue:'dvr',solar:'custom',upgrade:'existing',unsure:'custom'}[value];
   if(states.cctv.channels<states.cctv.cameras)states.cctv.channels=[4,8,16,32,64].find(n=>n>=states.cctv.cameras)||64;
   if(states.cctv.cameras>64)states.cctv.recorderType='custom';
   for(const name of ['recorderType','channels']){const control=fields.querySelector('[name="'+name+'"]');if(control)control.value=String(states.cctv[name]);}
  }
  refreshIncluded();updateSummary();
 }
 function control(key){
  const r=c.fields[kind][key],box=el('div','es-field'),id='estimate-'+kind+'-'+key;
  if(r.type==='list'){
   const set=el('fieldset','es-options');set.append(el('legend','',r.label));
   for(const option of r.options){const label=el('label','es-check'),input=el('input');input.type='checkbox';input.name=key;input.value=option.id;input.checked=states[kind][key].includes(option.id);const text=el('span','');text.append(el('strong','',option.label),el('small','',kind==='website'?'Quoted if not included in package':'Model and compatibility must be confirmed'));label.append(input,text);input.addEventListener('change',()=>change(key,[...fields.querySelectorAll('[name="'+key+'"]:checked')].filter(i=>!i.disabled).map(i=>i.value)));set.append(label);}return set;
  }
  if(r.type==='boolean'){const label=el('label','es-check'),input=el('input');input.type='checkbox';input.name=key;input.id=id;input.checked=states[kind][key];label.append(input,el('span','',r.label));input.addEventListener('change',()=>change(key,input.checked));return label;}
  const label=el('label','',r.label);label.htmlFor=id;box.append(label);let input;
  if(r.options){input=el('select');input.append(...r.options.map(o=>new Option(o.label,o.id)));}
  else{input=el('input');input.type=r.type==='integer'?'number':'text';if(r.type==='integer'){input.min=r.min;input.max=r.max;input.step=1;input.inputMode='numeric';}if(r.maxLength)input.maxLength=r.maxLength;}
  input.name=key;input.id=id;input.value=states[kind][key]===null?'':String(states[kind][key]);
  input.addEventListener(r.type==='text'||r.type==='integer'&&!r.options?'input':'change',()=>change(key,r.type==='integer'?(input.value===''&&r.nullable?null:Number(input.value)):input.value));box.append(input);
  if(key==='pages')box.append(el('p','es-help','Included pages are not charged again. Beyond-package pages require an approved extra-page rate or a custom quotation.'));
  if(key==='cableMeters')box.append(el('p','es-help','Leave blank if unknown. The team must confirm cable routes, the included allowance and any extra materials.'));
  if(key==='city')box.append(el('p','es-help','Required before requesting a CCTV quotation. This information stays in this tab until you submit the reviewed enquiry.'));
  if(key==='channels')box.append(el('p','es-help','Capacity must cover every camera. 64-channel and existing/custom recorders require a technical quotation.'));
  return box;
 }
 function renderFields(){
  fields.replaceChildren();for(const [key]of Object.entries(c.fields[kind])){const group=control(key);group.dataset.estimatorField=key;fields.append(group);}setPackageOptions();refreshIncluded();
 }
 function go(index,focus=true){
  step=index;const group=c.steps[kind][step];heading.textContent=group.title;counter.textContent=`${kind==='website'?'Website':'CCTV'} · Step ${step+1} of ${c.steps[kind].length}`;progress.max=c.steps[kind].length;progress.value=step+1;
  [...steps.children].forEach((button,i)=>{button.setAttribute('aria-current',i===step?'step':'false');button.classList.toggle('is-current',i===step);});
  for(const area of fields.children)area.hidden=!group.fields.includes(area.dataset.estimatorField);
  resultNode.hidden=step!==c.steps[kind].length-1;actions.hidden=resultNode.hidden;prev.disabled=step===0;next.hidden=!resultNode.hidden;
  document.getElementById('estimator-technical-note').hidden=kind!=='cctv';
  book.hidden=kind!=='cctv';quote.textContent=kind==='website'?'Request Official Quotation':'Request Official CCTV Quotation';updateSummary();
  if(focus){heading.tabIndex=-1;heading.focus({preventScroll:true});document.getElementById('estimator-workbench').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}
 }
 function choose(nextKind){
  kind=nextKind;step=0;picker.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.estimatorKind===kind)));steps.replaceChildren();
  c.steps[kind].forEach((s,i)=>{const b=el('button','',`${String(i+1).padStart(2,'0')} ${s.title}`);b.type='button';b.addEventListener('click',()=>go(i));steps.append(b);});renderFields();go(0,false);
 }
 function validForRequest(){if(!result){showError('Please check the selected options.');return false;}if(kind==='cctv'&&!states.cctv.city.trim()){go(6);showError('Enter the installation suburb or city before continuing.');fields.querySelector('[name="city"]').focus();return false;}return true;}
 async function handover(booking=false){
  if(busy||!validForRequest())return;busy=true;quote.disabled=true;book.disabled=true;quote.setAttribute('aria-busy','true');
  try{const context={version:1,kind,configuration:result.configuration};if(booking)await bookingFromEstimator(context);else await quoteFromEstimator(context,retained||{});}catch(e){showError(e.message);}
  finally{busy=false;quote.disabled=false;book.disabled=false;quote.removeAttribute('aria-busy');}
 }
 picker.forEach(b=>b.addEventListener('click',()=>{if(!busy){choose(b.dataset.estimatorKind);go(0);}}));prev.addEventListener('click',()=>go(Math.max(0,step-1)));next.addEventListener('click',()=>{if(result)go(Math.min(c.steps[kind].length-1,step+1));});
 quote.addEventListener('click',()=>handover());book.addEventListener('click',()=>handover(true));document.getElementById('estimator-edit').addEventListener('click',()=>go(0));
 reset.addEventListener('click',()=>{if(busy)return;states[kind]=defaults(c,kind);choose(kind);go(0);});
 document.getElementById('estimator-source-date').textContent='Package sources checked '+c.policy.sourceCheckedOn+'. Effective date and VAT treatment are not published; all estimates require sales approval.';
 document.getElementById('estimator-technical-note').textContent=c.cctv.unsupportedNotice+' Retention targets are not guarantees; recorder/storage compatibility needs technical review.';
 choose(kind);
}
mount().catch(error=>{status.textContent=error.message+' Use the existing quotation or contact links below.';status.setAttribute('role','alert');root.hidden=true;});
