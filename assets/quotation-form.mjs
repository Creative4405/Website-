import {getQuotationSchema,matchService,cleanDraft,takeQuotationTransfer,QuotationClient} from '/chatbot/quotation.mjs?v=20261020-managed1';

const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const button=(label,fn,cls='q-secondary')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
let ready,styles;
export function initQuotation(){
  if(!ready)ready=(async()=>{
    // This entry point is also used directly by assistant handover.
    // Load its CSS here so both lazy entry points remain complete.
    await(styles||(styles=new Promise((resolve,reject)=>{
      const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/quotation-form.css?v=20261019-reviews1';
      css.onload=resolve;css.onerror=()=>{styles=null;css.remove();reject(Error('Quotation styles unavailable'));};document.head.append(css);
    })));
    return mount();
  })().catch(e=>{ready=null;throw e;});return ready;
}

async function mount(){
  const form=document.getElementById('cf');if(!form)throw Error('The homepage quotation form is unavailable.');
  const schema=await getQuotationSchema(),client=new QuotationClient();
  const select=document.getElementById('serviceSelect'),type=document.getElementById('requestType'),submit=document.getElementById('cfbtn'),panel=document.getElementById('quote-form');
  const oldValue=select.value;select.replaceChildren(new Option('Choose your main service…',''),...schema.services.map(s=>new Option(s.label,s.label)));const oldId=matchService(oldValue,schema);if(oldId)select.value=schema.services.find(s=>s.id===oldId).label;
  form.classList.add('fcg-quotation');
  let stage=1,busy=false,reviewData=null,reviewToken='',attempted=false,source='Website Form',language='en',draftAnswers={},additional=[],estimator=null,estimatorResult=null,estimatorTools=null;
  const quoteMode=()=>type.value==='Quotation / New Service';
  const id=()=>matchService(select.value,schema);
  const selected=()=>[...new Set([id(),...additional].filter(Boolean))];
  const map={company:'quote-company',email:'quote-from_email',phone:'quote-from_phone',location:'quote-project_location',requirements:'messageField',budget:'quote-budget_range',timeline:'quote-timeline',contact:'quote-preferred_contact'};
  const nodeFor=key=>document.getElementById(map[key]);
  const intro=el('div','q-intro');intro.append(el('p','q-eyebrow','LET’S PLAN YOUR PROJECT'),el('h3','','A clear brief. A considered solution.'),el('p','','Choose the services you need, tell us a little about your project, then review your request before it reaches our sales team.'));
  const progress=el('ol','q-progress');progress.setAttribute('aria-label','Quotation progress');['Project','Your details','Review'].forEach((label,i)=>{const li=el('li','',`${i+1}. ${label}`);progress.append(li);});
  const contactStage=el('section','q-stage'),projectStage=el('section','q-stage');
  contactStage.setAttribute('aria-label','Your contact details');projectStage.setAttribute('aria-label','Project requirements');
  projectStage.append(el('h3','','1 · Your project'),el('p','q-help','Required fields are marked *. Select more than one service if needed.'));
  contactStage.append(el('h3','','2 · Your details'),el('p','q-help','We’ll use these details to respond to your enquiry.'));
  const serviceGroup=select.closest('.cf-g');projectStage.append(serviceGroup);
  const extras=el('fieldset','q-extras');extras.append(el('legend','','Additional services (optional)'));const choices=el('div','q-service-grid');extras.append(choices);projectStage.append(extras);
  const questions=el('div','q-questions');projectStage.append(questions,nodeFor('location').closest('.cf-g'),nodeFor('requirements').closest('.cf-g'));
  const estimatePanel=el('section','q-estimate');estimatePanel.hidden=true;projectStage.insertBefore(estimatePanel,questions);
  const calculatorLink=el('a','q-secondary','Build a website or CCTV estimate');calculatorLink.href='/price-estimator/';projectStage.append(calculatorLink);
  contactStage.append(document.getElementById('quote-from_firstname').closest('.cf-row'),document.getElementById('quote-company').closest('.cf-g'),document.getElementById('quote-from_email').closest('.cf-row'),document.getElementById('quote-budget_range').closest('.cf-grid-3'));
  const attachment=el('p','q-help',schema.uploads.reason);projectStage.append(attachment);
  const sourceNotice=el('p','q-prefill');sourceNotice.hidden=true;
  const error=el('div','q-error');error.hidden=true;error.setAttribute('role','alert');
  const review=el('section','q-review');review.hidden=true;review.setAttribute('aria-label','Quotation enquiry summary');
  const result=el('section','q-result');result.hidden=true;result.setAttribute('role','status');
  const controls=el('div','q-controls'),back=button('Back',()=>setStage(1));controls.append(back,submit);
  const trapLabel=el('label','q-trap','Leave this field empty');trapLabel.setAttribute('aria-hidden','true');const trap=el('input');trap.name='quotation_website';trap.tabIndex=-1;trap.autocomplete='off';trapLabel.append(trap);
  const routeGroup=type.closest('.cf-g');form.prepend(intro,routeGroup,progress,sourceNotice,error,projectStage,contactStage,review,result);form.append(trapLabel,controls);
  const help=el('div','q-handover');for(const [label,url] of [['Contact our team','/contact/'],['Chat on WhatsApp','https://wa.me/27638095519']]){const a=el('a','',label);a.href=url;help.append(a);}help.hidden=true;form.append(help);
  const originalRequired=new Map([...form.querySelectorAll('input,select,textarea')].map(c=>[c,c.required]));
  document.getElementById('quote-from_firstname').autocomplete='given-name';document.getElementById('quote-from_lastname').autocomplete='family-name';
  nodeFor('phone').addEventListener('input',()=>nodeFor('phone').setCustomValidity(''));
  nodeFor('email').autocomplete='email';nodeFor('phone').autocomplete='tel';nodeFor('phone').inputMode='tel';nodeFor('company').autocomplete='organization';
  document.getElementById('quote-from_firstname').maxLength=50;document.getElementById('quote-from_lastname').maxLength=50;
  for(const [key,domId] of Object.entries(map)){const control=document.getElementById(domId),rules=schema.common[key];control.maxLength=rules.maxLength;if(rules.minLength&&control.tagName!=='SELECT')control.minLength=rules.minLength;if(rules.pattern)control.pattern=rules.pattern;}
  const labels={ 'quote-from_firstname':'First name *','quote-from_lastname':'Last name *','quote-company':'Company / site name (optional)','quote-from_email':'Email address *','quote-from_phone':'Phone / WhatsApp number *','quote-project_location':'Business / installation location','serviceSelect':'Main service *','quote-budget_range':'Budget (optional)','quote-timeline':'Preferred timeline (optional)','quote-preferred_contact':'Preferred contact method *','messageField':'Describe your requirements *'};
  for(const [key,label] of Object.entries(labels))form.querySelector(`label[for="${key}"]`).textContent=label;
  const saveAnswers=()=>{for(const control of questions.querySelectorAll('[data-service]')){(draftAnswers[control.dataset.service] ||= {})[control.dataset.field]=control.value;}};
  function renderServices(){
    saveAnswers();choices.replaceChildren();additional=additional.filter(s=>s!==id());
    for(const service of schema.services){if(service.id===id())continue;const label=el('label','q-service-choice'),check=el('input');check.type='checkbox';check.value=service.id;check.checked=additional.includes(service.id);check.name='additional_services[]';check.addEventListener('change',()=>{additional=check.checked?[...additional,service.id]:additional.filter(s=>s!==service.id);renderServices();});label.append(check,el('span','',service.label));choices.append(label);}
    questions.replaceChildren();
    for(const serviceId of selected()){
      const service=schema.services.find(s=>s.id===serviceId),fieldset=el('fieldset','q-service-fields');fieldset.append(el('legend','',service.label));const grid=el('div','q-field-grid');fieldset.append(grid);
      for(const field of service.fields){
        const group=el('div','cf-g'+(field.type==='textarea'?' q-wide':'')),control=el(field.options?'select':field.type==='textarea'?'textarea':'input');
        const controlId=`q-${serviceId}-${field.id}`;control.id=controlId;control.name=`answers[${serviceId}][${field.id}]`;control.dataset.service=serviceId;control.dataset.field=field.id;control.maxLength=field.maxLength;control.required=quoteMode()&&field.required;
        const label=el('label','',field.label+(field.required?' *':' (optional)'));label.htmlFor=controlId;
        if(field.options)control.append(new Option('Please choose…',''),...field.options.map(o=>new Option(o,o)));else if(field.type!=='textarea')control.type='text';
        control.value=draftAnswers[serviceId]?.[field.id]||'';group.append(label,control);grid.append(group);
      }
      questions.append(fieldset);
    }
    nodeFor('location').required=quoteMode()&&selected().some(s=>['security','alarm','access','networking'].includes(s));
    form.querySelector('label[for="quote-project_location"]').textContent='Business / installation location'+(nodeFor('location').required?' *':' (optional)');
    lockEstimateFields();
  }
  function lockEstimateFields(){
    for(const c of form.querySelectorAll('[data-estimator-owned]')){delete c.dataset.estimatorOwned;c.disabled=false;}
    if(!estimator||!estimatorResult||!quoteMode())return;
    const service=estimator.kind==='website'?'website':'security',owned=estimatorTools.quotationAnswers(estimatorResult);
    for(const c of questions.querySelectorAll('[data-service]'))if(c.dataset.service===service&&Object.hasOwn(owned,c.dataset.field)){c.dataset.estimatorOwned='true';c.disabled=true;}
    if(estimator.kind==='cctv'){nodeFor('location').dataset.estimatorOwned='true';nodeFor('location').disabled=true;}
  }
  function removeEstimate(){estimator=null;estimatorResult=null;source='Website Form';estimatePanel.hidden=true;sourceNotice.hidden=true;lockEstimateFields();setStage(stage,false);}
  select.addEventListener('change',()=>{if(estimator&&!selected().includes(estimator.kind==='website'?'website':'security'))removeEstimate();renderServices();});
  function setStage(value,focus=true){
    stage=value;projectStage.hidden=quoteMode()&&value!==1;contactStage.hidden=quoteMode()&&value!==2;review.hidden=value!==3;result.hidden=true;controls.hidden=value===3;back.hidden=!quoteMode()||value===1;
    submit.textContent=!quoteMode()?'Send Request':value===1?'Continue to contact details':'Review quotation request';
    [...progress.children].forEach((li,i)=>{if(i===value-1)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});
    // Hidden stages do not participate in native validity checks; server checks all fields.
    for(const area of [projectStage,contactStage])for(const c of area.querySelectorAll('input,select,textarea'))c.disabled=area.hidden||c.dataset.estimatorOwned==='true';
    if(focus){(value===3?review:value===2?contactStage:projectStage).scrollIntoView({behavior:'smooth',block:'start'});requestAnimationFrame(()=>{const target=value===3?review:value===2?contactStage:projectStage;(target.querySelector('input:not([type="checkbox"]),select,textarea,button')||target).focus({preventScroll:true});});}
  }
  function modeChanged(){
    if(busy)return;
    form.classList.toggle('q-mode',quoteMode());progress.hidden=!quoteMode();intro.hidden=!quoteMode();extras.hidden=!quoteMode();questions.hidden=!quoteMode();attachment.hidden=!quoteMode();
    if(!quoteMode()&&estimator)removeEstimate();
    sourceNotice.hidden=!quoteMode()||!['FCG Virtual Assistant','Price Estimator','Managed Services'].includes(source);error.hidden=true;help.hidden=true;
    for(const [control,required] of originalRequired)control.required=required;
    if(quoteMode()){
      select.required=true;for(const key of ['email','phone','requirements','contact'])nodeFor(key).required=true;
      client.session().catch(()=>{});
    }
    renderServices();setStage(1,false);
  }
  form.addEventListener('fcg:route',modeChanged);
  function read(){
    saveAnswers();
    const draft={version:2,name:[document.getElementById('quote-from_firstname').value,document.getElementById('quote-from_lastname').value].map(s=>s.trim()).filter(Boolean).join(' '),services:selected(),answers:draftAnswers,source,language};
    for(const key of Object.keys(map))draft[key]=nodeFor(key).value;
    if(draft.contact==='Phone call')draft.contact='Phone';
    if(estimator)draft.estimator=estimator;
    return cleanDraft(draft,schema);
  }
  function busyState(on){busy=on;form.setAttribute('aria-busy',String(on));form.querySelectorAll('input,select,textarea,button').forEach(c=>c.disabled=on);if(!on&&stage<3)setStage(stage,false);}
  function showError(err){error.textContent=err.message;error.hidden=false;help.hidden=false;error.scrollIntoView({block:'nearest'});}
  async function advance(){
    if(busy||!quoteMode())return;
    const digits=nodeFor('phone').value.replace(/\D/g,'').length,rules=schema.common.phone;
    nodeFor('phone').setCustomValidity(stage===2&&(digits<rules.minDigits||digits>rules.maxDigits)?'Please enter a phone number with 7 to 15 digits.':'');
    if(!form.reportValidity())return;
    if(stage===1){setStage(2);return;}
    reviewData=read();busyState(true);error.hidden=true;
    try{const response=await client.request('review',reviewData,{website:trap.value});reviewToken=response.token;renderReview(response.summary);}
    catch(err){showError(err);}
    finally{busyState(false);}
  }
  function renderReview(summary){
    review.replaceChildren(el('h3','','3 · Review your quotation request'),el('p','q-help','Check every detail. Nothing has been sent yet.'));
    const list=el('dl','q-summary');for(const [label,value] of Object.entries(summary)){list.append(el('dt','',label),el('dd','',value));}review.append(list);
    const privacy=el('p','q-privacy',schema.privacy+' '),policy=el('a','','Privacy Policy');policy.href='/privacy/';privacy.append(policy);review.append(privacy);
    const row=el('div','q-controls');row.append(button('Submit Quotation Request',()=>send(false),'cf-btn'),button('Edit Details',()=>{reviewToken='';setStage(1);}),button('Cancel',cancel));review.append(row);setStage(3);review.tabIndex=-1;review.focus({preventScroll:true});
  }
  function success(response){
    review.hidden=true;projectStage.hidden=true;contactStage.hidden=true;controls.hidden=true;error.hidden=true;help.hidden=true;result.hidden=false;
    result.replaceChildren(el('p','q-eyebrow','REQUEST SUBMITTED'),el('h3','',estimator?'Thank you for choosing Future Creative Group.':'Thank you for contacting Future Creative Group.'),el('p','',estimator?'Your estimate and quotation request have been submitted to our sales team.':'Your quotation request has been submitted successfully.'),el('p','q-reference','Reference: '+response.reference),el('p','',estimator?'Our team will review your requirements and contact you with an official quotation.':'Our sales team will review your requirements and contact you as soon as possible.'));
    const links=el('div','q-success-links');for(const [label,url]of[['Return to Homepage','/'],['View Our Services','/services/'],['Book a Consultation','/book-consultation/'],['Contact via WhatsApp','https://wa.me/27638095519']]){const a=el('a','q-secondary',label);a.href=url;links.append(a);}result.append(links);result.tabIndex=-1;result.focus();result.scrollIntoView({block:'center'});
    form.reset();draftAnswers={};additional=[];reviewData=null;reviewToken='';attempted=false;source='Website Form';language='en';estimator=null;estimatorResult=null;estimatePanel.hidden=true;sourceNotice.hidden=true;
  }
  async function send(checkOnly){
    if(busy||!reviewData)return;busyState(true);error.hidden=true;attempted=true;
    try{
      const response=await client.request(checkOnly?'status':'submit',reviewData,{token:reviewToken,confirmed:!checkOnly,website:trap.value});
      if(response.accepted){success(response);return;}
      if(response.retryable){const error=Error('The email service has not accepted this request. You can retry safely.');error.retryable=true;throw error;}
      throw Error('Submission status is not confirmed. Please contact our team.');
    }catch(err){
      showError(err);const row=review.querySelector('.q-controls');row.replaceChildren();
      if(err.retryable)row.append(button('Retry submission',()=>send(false),'cf-btn'));
      else if(err.uncertain)row.append(button('Check submission status',()=>send(true),'cf-btn'));
      else if(err.status===403||err.status===409&&!err.uncertain)row.append(button('Review details again',()=>{reviewToken='';setStage(1);}));
      row.append(button('Cancel',cancel));
    }finally{busyState(false);}
  }
  function cancel(){
    if(busy)return;error.hidden=true;help.hidden=true;reviewToken='';reviewData=null;setStage(1);
    sourceNotice.hidden=false;sourceNotice.textContent=attempted?'Your details are preserved. Please check the earlier submission status with the team before creating another request.':'Your details are preserved for editing. No quotation request has been sent.';attempted=false;
  }
  function setValue(key,value){const c=nodeFor(key);if(!c||!value)return;if(c.tagName==='SELECT'&&![...c.options].some(o=>o.value===value))c.add(new Option(value,value));c.value=value;}
  async function prefill(supplied){
    if(busy)throw Error('Please wait for the current quotation submission to finish.');
    const draft=cleanDraft(supplied,schema);
    let nextResult=null;
    if(draft.estimator){estimatorTools=await import('/chatbot/estimator.mjs?v=20261019-reviews1');nextResult=estimatorTools.calculate(await estimatorTools.getEstimatorConfig(),draft.estimator.kind,draft.estimator.configuration);const service=draft.estimator.kind==='website'?'website':'security';draft.answers[service]={...(draft.answers[service]||{}),...estimatorTools.quotationAnswers(nextResult)};if(service==='security')draft.location=nextResult.configuration.city;}
    estimator=null;estimatorResult=null;estimatePanel.hidden=true;source=draft.source;language=draft.language;
    type.value='Quotation / New Service';type.dispatchEvent(new Event('change'));
    if(draft.services.length){select.value=schema.services.find(s=>s.id===draft.services[0]).label;additional=draft.services.slice(1);}
    const parts=(draft.name||'').split(/\s+/);if(draft.name){document.getElementById('quote-from_firstname').value=parts.shift();document.getElementById('quote-from_lastname').value=parts.join(' ');}
    for(const key of Object.keys(map))setValue(key,draft[key]);
    saveAnswers();for(const [service,answers]of Object.entries(draft.answers))draftAnswers[service]={...(draftAnswers[service]||{}),...answers};
    estimator=draft.estimator||null;estimatorResult=nextResult;
    if(estimator){
      const details=el('details');details.append(el('summary','','View your full indicative estimate'));const dl=el('dl','q-summary');for(const [label,value]of Object.entries(estimatorTools.estimateSummary(estimatorResult)))dl.append(el('dt','',label),el('dd','',value));details.append(dl);
      estimatePanel.replaceChildren(el('h3','','Your price estimator configuration'),el('p','q-help','Package selections are linked to this estimate. Use Edit Configuration to change them; your contact details are preserved. You can edit your contact information and additional notes here.'),details,button('Edit Configuration',async()=>{try{const {rememberEstimatorEdit}=await import('./estimator-handover.mjs?v=20261020-managed1');rememberEstimatorEdit(read());}catch(e){showError(e);}}),button('Remove estimate',()=>removeEstimate()));estimatePanel.hidden=false;
    }
    questions.replaceChildren();renderServices();sourceNotice.textContent=estimator?'Prepared from your Price Estimator. Review the configuration, add your contact details, then confirm your request. Nothing has been sent.':source==='Managed Services'?'Prepared from your managed-service requirements. Review the details and add your contact information. Nothing has been sent.':'Prepared with the FCG Virtual Assistant. Check the captured details and add anything that is missing. You can edit every field.';sourceNotice.hidden=!['FCG Virtual Assistant','Price Estimator','Managed Services'].includes(source);panel.open=true;setStage(1);form.scrollIntoView({block:'start',behavior:'smooth'});
  }
  modeChanged();const transfer=takeQuotationTransfer(schema);
  if(transfer){
    // A failed estimate lookup must not reject an already-mounted form. Keep
    // the original transfer in this closure so a retry cannot lose contacts
    // or mount duplicate controls and event handlers.
    const retry=button('Retry estimate transfer',async()=>{
      retry.disabled=true;
      try{await prefill(transfer);retry.remove();error.hidden=true;}
      catch(e){showError(e);}
      finally{retry.disabled=false;}
    });
    try{await prefill(transfer);}
    catch(e){showError(e);sourceNotice.hidden=false;sourceNotice.textContent='Your estimate and contact details are preserved in this tab. Retry the transfer when pricing is available, or contact our team.';sourceNotice.append(' ',retry);}
  }
  return {advance,prefill,modeChanged};
}
