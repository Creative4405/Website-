import {QuotationClient} from '/chatbot/quotation.mjs?v=20261020-managed1';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const form=document.getElementById('support-form');
async function mount(){
 const response=await fetch('/chatbot/support.json',{cache:'no-cache'});if(!response.ok)throw Error('Support questions could not load. Please refresh or contact our team.');
 const schema=await response.json(),client=new QuotationClient('support'),fields=document.getElementById('support-fields'),review=document.getElementById('support-review'),result=document.getElementById('support-result'),error=document.getElementById('support-form-error'),status=document.getElementById('support-status'),fileInput=document.getElementById('support-files'),fileList=document.getElementById('support-file-list'),submit=document.getElementById('support-submit'),trap=document.getElementById('support-website');
 const input=key=>document.getElementById('support-'+key);let files=[],busy=false,snapshot=null,token='',attempted=false,limits={maxFiles:3,maxFileBytes:2097152,maxTotalBytes:6291456,retentionMinutes:30};
 const focus=area=>{area.tabIndex=-1;area.focus({preventScroll:true});area.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});};
 const showError=e=>{error.textContent=String(e.message||e).replaceAll('quotation','support');error.hidden=false;error.scrollIntoView({block:'nearest'});if(e.status===403)files.forEach(f=>f.server=null);};
 const button=(text,handler,primary=false)=>{const b=el('button',primary?'hp-button':'hp-button hp-button--quiet',text);b.type='button';b.addEventListener('click',handler);return b;};
 function setBusy(value){busy=value;form.setAttribute('aria-busy',String(value));for(const c of form.querySelectorAll('input,select,textarea,button'))c.disabled=value;if(!value&&limits.uploadsAvailable===false)fileInput.disabled=true;}
 function say(text){status.textContent=text;status.hidden=!text;}
 function read(){return {version:1,...Object.fromEntries(Object.keys(schema.fields).map(key=>[key,input(key).value.trim()])),uploads:files.map(f=>f.server.token),consent:input('consent').checked,acknowledgement:input('acknowledgement').checked};}
 function drawFiles(){
  fileList.replaceChildren();for(const item of files){const li=el('li');li.append(el('span','',item.file.name+' · '+(item.file.size/1024).toFixed(1)+' KB'+(item.server?' · validated':'')));const remove=button('Remove',async()=>{if(busy)return;setBusy(true);error.hidden=true;try{if(item.server)await client.request('removeUpload',null,{token:item.server.token,website:trap.value});files=files.filter(x=>x!==item);token='';drawFiles();}catch(e){showError(e);}finally{setBusy(false);}});remove.setAttribute('aria-label','Remove '+item.file.name);li.append(remove);fileList.append(li);}
 }
 fileInput.addEventListener('change',()=>{
  if(busy)return;error.hidden=true;const chosen=[...fileInput.files];fileInput.value='';
  for(const file of chosen){if(!/\.(pdf|jpe?g|png|webp)$/i.test(file.name)){showError('Only PDF, JPG, JPEG, PNG and WebP files are allowed.');continue;}if(!file.size||file.size>limits.maxFileBytes){showError('Choose a non-empty file smaller than '+(limits.maxFileBytes/1048576).toFixed(1)+' MB.');continue;}if(files.length>=limits.maxFiles||files.reduce((n,x)=>n+x.file.size,0)+file.size>limits.maxTotalBytes){showError('Attachment count or combined-size limit reached. Remove a file first.');continue;}if(!files.some(x=>x.file.name===file.name&&x.file.size===file.size&&x.file.lastModified===file.lastModified))files.push({file,server:null});}drawFiles();
 });
 async function upload(item){
  await client.session();const body=new FormData();body.set('kind','support');body.set('action','upload');body.set('csrf',client.csrf);body.set('website',trap.value);body.set('file',item.file);
  let response;try{response=await fetch('/chatbot/api.php',{method:'POST',credentials:'same-origin',body,signal:AbortSignal.timeout(30000)});}catch{throw Error('The attachment upload could not be confirmed. Your files and details are preserved; try Review Support Request again.');}
  let data;try{data=await response.json();}catch{throw Error('The upload service returned an unexpected response. Try again or remove the file and submit without attachments.');}
  if(!response.ok){if(response.status===403)client.csrf='';const e=Error(data.error||'The attachment could not be accepted.');e.status=response.status;throw e;}return data.attachment;
 }
 function edit(cancel=false){fields.hidden=false;review.hidden=true;result.hidden=true;error.hidden=true;snapshot=null;token='';if(cancel)say(attempted?'Your details are preserved. Check the earlier submission status with our team before creating another request.':'Your details are preserved. No support email has been sent. Temporary attachments can be removed here or will expire.');focus(fields);}
 function renderReview(summary){
  review.replaceChildren(el('p','rs-kicker','REVIEW YOUR REQUEST'),el('h2','','Check the details before sending.'),el('p','rs-help','Your files have been validated for temporary storage. No support email has been sent. Review everything, then explicitly confirm.'));
  const dl=el('dl','rs-summary');for(const [label,value]of Object.entries(summary))dl.append(el('dt','',label),el('dd','',value));review.append(dl,el('p','rs-notice',schema.notice));
  const row=el('div','rs-actions');row.append(button('Submit Support Request',()=>send(false),true),button('Edit Details',()=>edit()),button('Cancel',()=>edit(true)));review.append(row);fields.hidden=true;review.hidden=false;focus(review);
 }
 function success(response){
  fields.hidden=true;review.hidden=true;error.hidden=true;status.hidden=true;result.hidden=false;result.replaceChildren(el('p','rs-kicker','REQUEST RECEIVED'),el('h2','','Thank you for contacting Future Creative Group.'),el('p','','Your IT support request has been received.'),el('p','rs-reference','Support Reference: '+response.reference),el('p','rs-help','Our technical team will review your request and contact you regarding the next steps.'));
  if(snapshot?.acknowledgement)result.append(el('p','rs-help',response.acknowledgement==='accepted'?'Your acknowledgement email has been sent.':response.acknowledgement==='pending'?'Your acknowledgement is still being processed.':'Your support request was accepted, but the customer acknowledgement could not be confirmed. Please keep your reference.'));
  const row=el('div','rs-actions');for(const [label,url]of [['Return to Homepage','/'],['Contact Support','#support-channels'],['Open Client Portal','/portal/']]){const a=el('a','hp-button hp-button--quiet',label);a.href=url;row.append(a);}row.append(button('Start a new request',()=>{attempted=false;edit();},true));result.append(row);form.reset();files=[];drawFiles();snapshot=null;token='';attempted=false;focus(result);
 }
 async function send(statusOnly){
  if(busy||!snapshot)return;setBusy(true);error.hidden=true;attempted=true;
  try{const response=await client.request(statusOnly?'status':'submit',snapshot,{token,confirmed:!statusOnly,website:trap.value});if(response.accepted){success(response);return;}const e=Error('The email service has not accepted this request. You can retry safely.');e.retryable=response.retryable;throw e;}
  catch(e){showError(e);const row=review.querySelector('.rs-actions');row.replaceChildren();if(e.retryable)row.append(button('Retry submission',()=>send(false),true));else if(e.uncertain)row.append(button('Check submission status',()=>send(true),true));else if(e.status===403||e.status===409)row.append(button('Review details again',()=>edit()));row.append(button('Cancel',()=>edit(true)));}
  finally{setBusy(false);}
 }
 input('phone').addEventListener('input',()=>input('phone').setCustomValidity(''));
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy||fields.hidden)return;error.hidden=true;const digits=input('phone').value.replace(/\D/g,'').length;input('phone').setCustomValidity(digits<7||digits>15?'Use a phone number with 7 to 15 digits.':'');if(!form.reportValidity())return;
  setBusy(true);try{for(const [i,item]of files.entries()){if(!item.server){say('Validating attachment '+(i+1)+' of '+files.length+'…');item.server=await upload(item);}}drawFiles();snapshot=read();say('Preparing your request summary…');const response=await client.request('review',snapshot,{website:trap.value});token=response.token;status.hidden=true;renderReview(response.summary);}
  catch(e){showError(e);say('Your details and selected files are preserved. You can retry, remove an attachment or contact support.');}
  finally{setBusy(false);}
 });
 const category=new URLSearchParams(location.search).get('category'),index=schema.categoryKeys.indexOf(category);if(index>=0)input('category').value=schema.categories[index];
 try{const key='fcg-order-support-transfer-v1',raw=sessionStorage.getItem(key);sessionStorage.removeItem(key);const handover=JSON.parse(raw||'null');if(handover?.expires>Date.now()&&typeof handover.description==='string'){input('description').value=handover.description.slice(0,schema.fields.description.maxLength);}}catch{}
 submit.disabled=false;client.session().then(()=>{if(client.supportUploads){limits=client.supportUploads;document.getElementById('support-file-help').textContent='Up to '+limits.maxFiles+' files, '+(limits.maxFileBytes/1048576).toFixed(1)+' MB each, '+(limits.maxTotalBytes/1048576).toFixed(1)+' MB combined. Files upload to private storage on review, expire after '+limits.retentionMinutes+' minutes and are deleted after acceptance. Only confirmation sends email. Use a flattened PDF without scripts/forms, or an image.';if(!limits.uploadsAvailable){fileInput.disabled=true;say('Attachments are currently unavailable. You can still request support without files.');}else if(!limits.imagesAvailable)say('Image processing is unavailable on this server. Submit without images or use a simple PDF.');}}).catch(()=>{});
}
if(form)mount().catch(e=>{const error=document.getElementById('support-form-error');error.textContent=e.message;error.hidden=false;});
