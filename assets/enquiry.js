(() => {
  const form = document.getElementById('cf');
  const panel = document.getElementById('quote-form');
  const requestType = document.getElementById('requestType');
  let lastRouteType;
  // The native no-JavaScript form has one honest destination: General Enquiries.
  // Enable the other departments only when their routing handler is available.
  if(requestType)for(const option of requestType.options)option.disabled=false;
  const routes = {
    'Quotation / New Service':{label:'Sales Department',email:'sales@futurecreativegroup.co.za',note:'Sales Department'},
    'Technical Support':{label:'Support Department',email:'support@futurecreativegroup.co.za',note:'Support Department'},
    'Accounts / Payments':{label:'Accounts Department',email:'account@futurecreativegroup.co.za',note:'Accounts Department'},
    'Administration':{label:'Admin Department',email:'admin@futurecreativegroup.co.za',note:'Admin Department'},
    'General Enquiry':{label:'General Department',email:'info@futurecreativegroup.co.za',note:'General Enquiries'}
  };
  function syncRoute() {
    if(!form)return;
    const route=routes[requestType?.value] || routes['General Enquiry'];
    form.action=requestType?.value==='Quotation / New Service'?'/chatbot/api.php':'https://formsubmit.co/'+route.email;
    document.getElementById('departmentName').value=route.label;
    document.getElementById('departmentEmail').value=route.email;
    form.querySelector('[name="_subject"]').value=route.label+' - Future Creative Group Website Enquiry';
    document.getElementById('departmentRouteNote').textContent=requestType?.value==='Quotation / New Service'?'Your reviewed quotation request will be sent to the Sales Department.':'This enquiry will be routed to '+route.note+'.';
    if(lastRouteType!==requestType.value){lastRouteType=requestType.value;form.dispatchEvent(new CustomEvent('fcg:route'));}
  }
  function openQuote(focus=false) {
    if(!panel)return;
    if(panel.tagName==='DETAILS')panel.open=true;
    ensureQuotation().then(ui=>{if(form?.querySelector('.q-result:not([hidden])'))ui.modeChanged();}).catch(()=>{});
    if(focus)form?.querySelector('input:not([type="hidden"])')?.focus({preventScroll:true});
  }
  function prefill(data) {
    if(!form)return;
    const select=document.getElementById('serviceSelect');const message=document.getElementById('messageField');
    if(data.service){const match=[...select.options].find(o=>o.text===data.service||o.text.includes(data.service)||data.service.includes(o.text));if(match)select.value=match.value;}
    if(data.message){
      requestType.value=/account|invoice|payment|billing|statement/i.test(data.message)?'Accounts / Payments':/admin|document|paia|privacy/i.test(data.message)?'Administration':/support|repair|assistance|fault|technical/i.test(data.message)?'Technical Support':/inspection|consultation|quote|package|proposal|new service|website/i.test(data.message)?'Quotation / New Service':'General Enquiry';
      if(!message.value.trim()||data.replaceMessage==='true')message.value=data.message;
    }
    syncRoute();
  }
  document.querySelectorAll('.lead-cta').forEach(link=>link.addEventListener('click',()=>{
    const data={service:link.dataset.service,message:link.dataset.message,replaceMessage:link.dataset.replaceMessage};
    if(form){prefill(data);openQuote();}
    else {try{sessionStorage.setItem('fcg-enquiry-prefill',JSON.stringify(data));}catch{}}
  }));
  if(!form)return;
  let ready,advancing=false;
  function ensureQuotation(){
    if(ready)return ready;
    panel.querySelector('.q-load-state')?.remove();
    const notice=document.createElement('p');notice.className='q-load-state';notice.setAttribute('role','status');notice.textContent='Loading quotation form…';
    form.before(notice);form.setAttribute('aria-busy','true');
    ready=import('/assets/quotation-form.mjs?v=20261020-managed1').then(module=>module.initQuotation()).then(ui=>{notice.remove();return ui;}).catch(error=>{
      ready=null;notice.setAttribute('role','alert');notice.textContent='The quotation form could not load. Reopen it to try again, or use the Contact page. Your details are preserved.';throw error;
    }).finally(()=>form.removeAttribute('aria-busy'));
    return ready;
  }
  panel.addEventListener('toggle',()=>{if(panel.open)ensureQuotation().catch(()=>{});});
  const fragment=()=>{if(['#quote-form','#contact'].includes(location.hash)){openQuote();requestType.value='Quotation / New Service';syncRoute();}};fragment();window.addEventListener('hashchange',fragment);
  document.querySelectorAll('a[href="#quote-form"],a[href="/#quote-form"]').forEach(a=>a.addEventListener('click',()=>{openQuote();requestType.value='Quotation / New Service';syncRoute();}));
  try{const saved=sessionStorage.getItem('fcg-enquiry-prefill');if(saved){sessionStorage.removeItem('fcg-enquiry-prefill');prefill(JSON.parse(saved));openQuote();}}catch{}
  requestType?.addEventListener('change',syncRoute);syncRoute();
  form.addEventListener('submit',async event=>{
    syncRoute();
    if(requestType.value==='Quotation / New Service'){
      event.preventDefault();
      if(advancing)return;advancing=true;
      try{await(await ensureQuotation()).advance();}catch{/* The load failure notice includes the alternative route. */}
      finally{advancing=false;}
      return;
    }
    const button=document.getElementById('cfbtn');button.disabled=true;button.textContent='Sending…';
  });
})();
