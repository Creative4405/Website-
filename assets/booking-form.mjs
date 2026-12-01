import {getBookingSchema,cleanBooking,takeBookingTransfer} from '/chatbot/booking.mjs?v=20261020-managed1';
import {QuotationClient} from '/chatbot/quotation.mjs?v=20261020-managed1';

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
let ready;
export function initBooking(){return ready ||= mount().catch(error=>{ready=null;throw error;});}

async function mount(){
  let estimator=null;
  const form=document.getElementById('booking-form');if(!form)return;
  const schema=await getBookingSchema(),client=new QuotationClient('booking'),fields=document.getElementById('booking-fields'),review=document.getElementById('booking-review'),result=document.getElementById('booking-result'),error=document.getElementById('booking-error'),notice=document.getElementById('booking-prefill'),submit=document.getElementById('booking-submit'),trap=document.getElementById('booking-website');
  const control=key=>form.elements.namedItem(key),labelFor=key=>schema.fields[key].label;
  let source='Website Form',language='en',busy=false,snapshot=null,token='',attempted=false;
  const showError=message=>{error.textContent=message;error.hidden=false;error.scrollIntoView({block:'nearest'});};
  const makeButton=(label,fn,primary=false)=>{const b=el('button',primary?'hp-button':'hp-button hp-button--quiet',label);b.type='button';b.addEventListener('click',fn);return b;};
  const focusArea=area=>{area.tabIndex=-1;area.focus({preventScroll:true});area.scrollIntoView({block:'start',behavior:'smooth'});};
  function dynamic(){
    const type=control('type').value,onsite=['On-Site Assessment','Technical Site Survey'].includes(type);
    for(const group of form.querySelectorAll('[data-types]')){
      group.hidden=!group.dataset.types.split('|').includes(type);
      for(const input of group.querySelectorAll('input,select,textarea')){input.disabled=group.hidden;input.required=!group.hidden;document.getElementById('label-'+input.name).textContent=labelFor(input.name)+(group.hidden?' (optional)':' *');}
    }
    for(const key of ['province','city']){control(key).required=onsite;document.getElementById('label-'+key).textContent=labelFor(key)+(onsite?' *':' (optional)');}
    document.querySelectorAll('[data-booking-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bookingChoice===type)));
  }
  control('type').addEventListener('change',dynamic);
  form.addEventListener('change',event=>{if(estimator&&event.target.name==='services[]'&&!form.querySelector('[name="services[]"][value="security"]:checked')){estimator=null;source='Website Form';notice.hidden=false;notice.textContent='CCTV estimate removed because CCTV & Security is no longer selected. Your other booking details are preserved.';}});
  for(const card of document.querySelectorAll('[data-booking-choice]'))card.addEventListener('click',()=>{
    if(busy)return;control('type').value=card.dataset.bookingChoice;edit(false);dynamic();form.scrollIntoView({block:'start',behavior:'smooth'});control('type').focus({preventScroll:true});
  });
  function setBusy(value){
    busy=value;form.setAttribute('aria-busy',String(value));for(const c of form.querySelectorAll('input,select,textarea,button'))c.disabled=value;
    document.querySelectorAll('[data-booking-choice]').forEach(b=>b.disabled=value);
    if(!value)dynamic();
  }
  function read(){
    if(estimator)estimator={...estimator,configuration:{...estimator.configuration,city:control('city').value.trim()}};
    const draft={version:1,services:[...form.querySelectorAll('[name="services[]"]:checked')].map(c=>c.value),acknowledgement:control('acknowledgement').checked,source,language,...(estimator?{estimator}:{})};
    for(const key of Object.keys(schema.fields))if(!['source','language'].includes(key))draft[key]=control(key).disabled?'':control(key).value;
    return cleanBooking(draft,schema);
  }
  function validate(){
    control('phone').setCustomValidity('');control('alternativeDate').setCustomValidity('');
    const count=control('phone').value.replace(/\D/g,'').length;
    if(count<schema.phone.minDigits||count>schema.phone.maxDigits)control('phone').setCustomValidity('Please enter a phone number with 7 to 15 digits.');
    if(control('alternativeDate').value&&control('alternativeDate').value===control('preferredDate').value)control('alternativeDate').setCustomValidity('Choose a different alternative date, or leave this empty.');
    if(!form.reportValidity())return false;
    if(!form.querySelector('[name="services[]"]:checked')){showError('Please select at least one service.');form.querySelector('[name="services[]"]').focus();return false;}
    return true;
  }
  control('phone').addEventListener('input',()=>control('phone').setCustomValidity(''));
  control('alternativeDate').addEventListener('input',()=>control('alternativeDate').setCustomValidity(''));
  function edit(cancel=false){
    fields.hidden=false;review.hidden=true;result.hidden=true;error.hidden=true;snapshot=null;token='';
    if(cancel){notice.hidden=false;notice.textContent=attempted?'Your details are preserved. Please check the earlier request status with our team before submitting another request.':'Your details are preserved. No booking request has been sent.';}
    dynamic();focusArea(fields);
  }
  function renderReview(summary){
    review.replaceChildren(el('p','bk-eyebrow','REVIEW YOUR REQUEST'),el('h2','','Check the details before sending.'),el('p','bk-muted','Your preferred dates are a request. Our team will confirm availability and any assessment fees.'));
    const dl=el('dl','bk-summary');for(const [label,value]of Object.entries(summary))dl.append(el('dt','',label),el('dd','',value));review.append(dl);
    const privacy=el('p','bk-privacy',schema.privacy+' '),link=el('a','','Privacy Policy');link.href='/privacy/';privacy.append(link);review.append(privacy);
    const buttons=el('div','bk-actions');buttons.append(makeButton('Submit Booking Request',()=>send(false),true),makeButton('Edit Details',()=>edit()),makeButton('Cancel',()=>edit(true)));review.append(buttons);fields.hidden=true;review.hidden=false;focusArea(review);
  }
  function success(response){
    fields.hidden=true;review.hidden=true;result.hidden=false;error.hidden=true;
    result.replaceChildren(el('p','bk-eyebrow','REQUEST RECEIVED'),el('h2','','Thank you for contacting Future Creative Group.'),el('p','','Your consultation or site assessment request has been received.'),el('p','bk-reference','Booking Reference: '+response.reference),el('p','bk-notice','Our team will contact you to confirm the appointment date, time and any applicable assessment fees.'));
    if(snapshot?.acknowledgement){const message=response.acknowledgement==='accepted'?'Your acknowledgement email has been sent.':response.acknowledgement==='pending'?'Your email acknowledgement is still being processed.':'Your request reached our sales email service, but we could not confirm the customer acknowledgement. Please keep this reference.';result.append(el('p','bk-muted',message));}
    const row=el('div','bk-actions');for(const [label,url]of[['Return to Homepage','/'],['View Our Services','/services/'],['Contact via WhatsApp','https://wa.me/27638095519']]){const a=el('a','hp-button hp-button--quiet',label);a.href=url;row.append(a);}result.append(row);focusArea(result);
    form.reset();source='Website Form';language='en';snapshot=null;token='';attempted=false;notice.hidden=true;estimator=null;
  }
  async function send(statusOnly){
    if(busy||!snapshot)return;setBusy(true);error.hidden=true;attempted=true;
    try{
      const response=await client.request(statusOnly?'status':'submit',snapshot,{token,confirmed:!statusOnly,website:trap.value});
      if(response.accepted){success(response);return;}
      const e=Error('The request has not been accepted. You can retry safely.');e.retryable=response.retryable;throw e;
    }catch(e){
      showError(e.message);const row=review.querySelector('.bk-actions');row.replaceChildren();
      if(e.retryable)row.append(makeButton('Retry submission',()=>send(false),true));
      else if(e.uncertain)row.append(makeButton('Check submission status',()=>send(true),true));
      else if(e.status===403||e.status===409)row.append(makeButton('Review details again',()=>edit()));
      row.append(makeButton('Cancel',()=>edit(true)));
    }finally{setBusy(false);}
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(busy||fields.hidden)return;error.hidden=true;if(!validate())return;snapshot=read();setBusy(true);
    try{const response=await client.request('review',snapshot,{website:trap.value});token=response.token;renderReview(response.summary);}
    catch(e){showError(e.message);}finally{setBusy(false);}
  });
  function prefill(supplied){
    if(busy)throw Error('Please wait for the current request to finish.');
    const draft=cleanBooking(supplied,schema);source=draft.source;language=draft.language;estimator=draft.estimator||null;
    for(const key of Object.keys(schema.fields))if(!['source','language'].includes(key)&&draft[key])control(key).value=draft[key];
    for(const check of form.querySelectorAll('[name="services[]"]'))check.checked=draft.services.includes(check.value);
    edit();notice.hidden=false;notice.textContent=estimator?'Prepared from your CCTV price estimator. Review the requirements and add your address and preferred dates. This is a booking request, not a confirmed appointment.':source==='Managed Services'?'Prepared from your managed-service requirements. Review the location and scope, then choose your preferred assessment dates. This is a request, not a confirmed appointment.':'Prepared with the FCG Virtual Assistant. Please review the captured service, location and requirements, then add your preferred dates. You can edit every detail.';
  }
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:schema.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  for(const key of ['preferredDate','alternativeDate'])control(key).min=today;
  // Match the hosting server's Johannesburg date when available.
  client.session().then(()=>{if(client.today)for(const key of ['preferredDate','alternativeDate'])control(key).min=client.today;}).catch(()=>{});
  dynamic();submit.disabled=false;const transfer=takeBookingTransfer(schema);if(transfer)prefill(transfer);
  const params=new URLSearchParams(location.search),requested=params.get('type');
  if(!transfer&&requested==='assessment'){control('type').value='On-Site Assessment';dynamic();}
  return {prefill};
}

if(document.getElementById('booking-form'))initBooking().catch(()=>{
  const error=document.getElementById('booking-error');error.textContent='The booking form could not load. Please refresh or contact our team using the links below.';error.hidden=false;
});
