import {QuotationClient} from '/chatbot/quotation.mjs?v=20261020-managed1';

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const length=value=>Array.from(value).length;
const pendingKey='fcg-review-pending-v1';
const forgetPending=()=>{try{sessionStorage.removeItem(pendingKey);}catch{}};
const rememberPending=reference=>{try{const old=JSON.parse(sessionStorage.getItem(pendingKey)||'null');reference=reference||old?.reference;sessionStorage.setItem(pendingKey,JSON.stringify({version:1,expires:Date.now()+7*86400000,...(reference?{reference}:{})}));}catch{}};
function pendingMarker(){try{const value=JSON.parse(sessionStorage.getItem(pendingKey)||'null');if(value?.version===1&&value.expires>Date.now())return value;forgetPending();}catch{}return null;}
let ready;
export function initClientReviews(){return ready ||= mount().catch(error=>{ready=null;throw error;});}

function mountFilters(){
 const group=document.querySelector('.crv-filters');if(!group)return;
 const cards=[...document.querySelectorAll('[data-review-category]')],count=document.getElementById('review-filter-count');
 group.hidden=false;
 for(const b of group.querySelectorAll('button'))b.addEventListener('click',()=>{
  for(const other of group.querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===b));
  for(const card of cards)card.hidden=b.dataset.reviewFilter!=='all'&&card.dataset.reviewCategory!==b.dataset.reviewFilter;
  const shown=cards.filter(c=>!c.hidden).length;if(count)count.textContent=shown+' '+(shown===1?'review':'reviews');
 });
}

async function mount(){
 mountFilters();
 const form=document.getElementById('client-review-form');if(!form)return;
 const schema=await fetch('/chatbot/review.json',{cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error('The review form settings could not load.');return r.json();});
 const client=new QuotationClient('review'),fields=document.getElementById('review-fields'),review=document.getElementById('review-confirmation'),result=document.getElementById('review-result'),error=document.getElementById('review-error'),submit=document.getElementById('review-next'),trap=document.getElementById('review-website');
 const control=key=>form.elements.namedItem(key),preview=document.getElementById('review-public-preview'),publicNotice=document.getElementById('review-public-notice');
 let busy=false,snapshot=null,token='',attempted=false,uncertain=false;
 const button=(label,fn,primary=false)=>{const b=el('button',primary?'hp-button':'hp-button hp-button--quiet',label);b.type='button';b.addEventListener('click',fn);return b;};
 const focus=area=>{area.tabIndex=-1;area.focus({preventScroll:true});area.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
 const showError=message=>{error.textContent=message;error.hidden=false;focus(error);};
 const count=()=>{const n=length(control('review').value);document.getElementById('review-character-count').textContent=n+' / '+schema.fields.review.maxLength+' characters';};
 const pending=pendingMarker();
 if(pending){
  fields.hidden=true;result.hidden=false;document.getElementById('review-loading').hidden=true;
  result.replaceChildren(el('h2','','Please check your earlier submission.'),el('p','crv-notice','A review submission was started in this tab, but its final status was not confirmed. To prevent duplicate feedback, please contact our team before submitting it again. Your review and contact details were not saved in the browser.'));
  if(typeof pending.reference==='string'&&/^FCG-REV-\d{4}-[A-F0-9]{32}$/.test(pending.reference))result.append(el('p','crv-reference','Reference: '+pending.reference));
  const contact=el('a','hp-button hp-button--quiet','Contact Our Team');contact.href='/contact/';result.append(contact);return;
 }
 function publicIdentity(){
  const mode=control('displayMode').value,name=control('name').value.trim(),company=control('company').value.trim();
  const identity=mode==='full'?name||'Your full name':mode==='first'?name.split(/\s+/)[0]||'Your first name':mode==='company'?company||'Your company name':'Anonymous client';
  return identity+(mode!=='anonymous'&&mode!=='company'&&control('showCompany').checked&&company?' · '+company:'');
 }
 function display(){
  const anonymous=control('displayMode').value==='anonymous',companyMode=control('displayMode').value==='company';
  if(anonymous){control('showCompany').checked=false;control('logoRequested').checked=false;}
  if(companyMode)control('showCompany').checked=true;
  if(!control('showCompany').checked)control('logoRequested').checked=false;
  control('showCompany').disabled=busy||anonymous||companyMode;
  control('logoRequested').disabled=busy||anonymous||!control('showCompany').checked;
  control('company').required=companyMode||control('showCompany').checked||control('logoRequested').checked;
  preview.textContent=publicIdentity();
  publicNotice.textContent=control('publicationConsent').checked?'These are your requested public details. Staff must still verify your experience and approve publication. A logo needs separate written authorisation.':'Publication permission is off. Your feedback will remain private unless you separately authorise publication.';
 }
 function setBusy(value){
  busy=value;form.setAttribute('aria-busy',String(value));
  for(const c of form.querySelectorAll('input,select,textarea,button'))c.disabled=value;
  display();
 }
 function read(){
  const data={version:1};
  for(const key of Object.keys(schema.fields))data[key]=control(key).value.trim();
  data.service=control('service').value;data.rating=control('rating').value?Number(control('rating').value):null;
  if(control('recommend').value)data.recommend=control('recommend').value;
  data.contactConsent=control('contactConsent').checked;data.publicationConsent=control('publicationConsent').checked;data.acknowledgement=control('acknowledgement').checked;
  data.display={mode:control('displayMode').value,showCompany:control('showCompany').checked,logoRequested:control('logoRequested').checked};
  return data;
 }
 function validate(){
  for(const key of Object.keys(schema.fields))control(key).setCustomValidity('');
  for(const [key,rules]of Object.entries(schema.fields)){
   const value=control(key).value.trim();
   if(rules.required&&!value)control(key).setCustomValidity('Please enter '+rules.label.toLowerCase()+'.');
   else if(value&&rules.minLength&&length(value)<rules.minLength)control(key).setCustomValidity(`Use at least ${rules.minLength} characters.`);
   else if(rules.maxLength&&length(value)>rules.maxLength)control(key).setCustomValidity(`Use no more than ${rules.maxLength} characters.`);
  }
  const phone=control('phone').value.trim(),digits=phone.replace(/\D/g,'').length;
  if(phone&&(digits<schema.fields.phone.minDigits||digits>schema.fields.phone.maxDigits))control('phone').setCustomValidity('Enter a phone number with 7 to 15 digits, or leave this empty.');
  if(/(?:https?:\/\/|www\.|\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i.test(control('review').value))control('review').setCustomValidity('Please remove links and email addresses from the written review.');
  return form.reportValidity();
 }
 function edit(){
  if(uncertain)return;
  snapshot=null;token='';fields.hidden=false;review.hidden=true;result.hidden=true;error.hidden=true;display();focus(fields);
 }
 function renderReview(summary){
  review.replaceChildren(el('p','crv-step','02 / Review before sending'),el('h2','','Check your feedback.'),el('p','crv-notice','Nothing has been sent yet. The submission remains private pending verification and a separate staff publication decision.'));
  const list=el('dl','crv-summary');for(const [label,value]of Object.entries(summary))list.append(el('dt','',label),el('dd','',value));review.append(list);
  const identity=el('div','crv-public-preview');identity.append(el('p','crv-small','Requested public identity'),el('p','',publicIdentity()),el('p','crv-small',snapshot.publicationConsent?'Publication permitted only after verification and staff approval; only your selected details may be used.':'No publication permission. This feedback remains private until separate authorisation is obtained.'));review.append(identity);
  const privacy=el('p','crv-small','Your email, phone number and project reference are private verification details. '),link=el('a','','Privacy Policy');link.href=schema.privacyUrl;privacy.append(link);review.append(privacy);
  const row=el('div','crv-actions');row.append(button('Submit My Review',()=>send(false),true),button('Edit Details',edit),button('Cancel',edit));review.append(row);fields.hidden=true;review.hidden=false;focus(review);
 }
 function success(response){
  if(response.accepted!==true||!/^FCG-REV-\d{4}-[A-F0-9]{32}$/.test(response.reference||'')){const e=Error('The review service did not confirm acceptance. Please contact our team before sending again.');e.uncertain=true;throw e;}
  const acknowledgement=snapshot?.acknowledgement;fields.hidden=true;review.hidden=true;result.hidden=false;error.hidden=true;
  result.replaceChildren(el('p','crv-step','Feedback received / Pending verification'),el('h2','','Thank you for sharing your experience with Future Creative Group.'),el('p','','Your review has been received and will be assessed before publication.'),el('p','crv-reference','Reference: '+response.reference),el('p','','We appreciate your feedback.'),el('p','crv-notice','Your feedback has not been published. Authorised staff will assess authenticity and your publication preferences. Publication is not guaranteed.'));
  if(acknowledgement)result.append(el('p','crv-small',response.acknowledgement==='accepted'?'The email service accepted your acknowledgement for delivery.':response.acknowledgement==='pending'?'Your acknowledgement is still being processed. Keep the reference above.':'We could not confirm the acknowledgement email. Your review is received; keep the reference above and do not submit it again.'));
  const row=el('div','crv-actions');for(const [label,url]of[['Explore Client Projects','/projects/'],['Contact Our Team','/contact/']]){const a=el('a','hp-button hp-button--quiet',label);a.href=url;row.append(a);}result.append(row);
  forgetPending();form.reset();snapshot=null;token='';attempted=false;uncertain=false;count();display();focus(result);
 }
 async function send(statusOnly){
  if(busy||!snapshot)return;setBusy(true);error.hidden=true;attempted=true;
  if(!statusOnly)rememberPending();
  try{
   const response=await client.request(statusOnly?'status':'submit',snapshot,{token,confirmed:!statusOnly,website:trap.value});
   if(response.accepted===true){success(response);return;}
   const e=Error(response.error||'The service has not confirmed acceptance. Check the submission status before sending again.');e.retryable=response.retryable===true;e.uncertain=!e.retryable;throw e;
  }catch(e){
   // A failed status fetch cannot establish rejection of an earlier send.
   const safeToReview=!statusOnly&&!uncertain&&([403,422].includes(e.status)||e.reviewRequired===true);
   uncertain=e.retryable!==true&&!safeToReview;
   if(uncertain)rememberPending(e.reference);else forgetPending();
   showError(e.message);const row=review.querySelector('.crv-actions');row.replaceChildren();
   if(e.retryable)row.append(button('Retry Submission',()=>send(false),true));
   else if(uncertain)row.append(button('Check Submission Status',()=>send(true),true));
   else if(safeToReview)row.append(button('Review Details Again',edit));
   if(!uncertain)row.append(button('Keep Details & Return',edit));
   const contact=el('a','hp-button hp-button--quiet','Contact Our Team');contact.href='/contact/';row.append(contact);
  }finally{setBusy(false);}
 }
 for(const service of schema.services){const option=el('option','',service.label);option.value=service.id;control('service').append(option);}
 for(const key of Object.keys(schema.fields))control(key).addEventListener('input',()=>control(key).setCustomValidity(''));
 for(const key of ['name','company','displayMode','showCompany','logoRequested','publicationConsent'])control(key).addEventListener('input',display);
 control('review').addEventListener('input',count);
 control('serviceDate').max=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit'}).format(new Date());
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy||fields.hidden||uncertain)return;error.hidden=true;if(!validate())return;
  snapshot=read();setBusy(true);
  try{const response=await client.request('review',snapshot,{website:trap.value});token=response.token;attempted=false;renderReview(response.summary);}
  catch(e){showError(e.message);}finally{setBusy(false);}
 });
 // Establish CSRF/spam timing early, without sending any feedback or contact data.
 await client.session();submit.disabled=false;document.getElementById('review-loading').hidden=true;count();display();
 return {client};
}

if(document.getElementById('client-review-form'))initClientReviews().catch(()=>{
 const error=document.getElementById('review-error');error.textContent='The secure review form could not load. Nothing new was sent by loading this page. If an earlier submission was not confirmed, contact sales@futurecreativegroup.co.za before sending again.';error.hidden=false;
 const loading=document.getElementById('review-loading');if(loading)loading.hidden=true;
});
