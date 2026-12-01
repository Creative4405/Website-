import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {captureRequirements,missingQuestions,cleanDraft} from '../chatbot/quotation.mjs';

const root=path.resolve(import.meta.dirname,'..'),schema=JSON.parse(await readFile(path.join(root,'chatbot/quotation.json'),'utf8'));
const store=await mkdtemp(path.join(tmpdir(),'fcg-quotation-test-')),out=process.env.CHATBOT_QA_DIR||path.join(store,'qa');await mkdir(out,{recursive:true});
const checks=[],messages=[];let mode='accept';
let draft=captureRequirements({},'I need a website for my cleaning company.',schema,'website');
draft=captureRequirements(draft,'A new company website with five pages and business email.',schema,'website');
assert.deepEqual(draft.services,['website','email']);assert.equal(draft.answers.website.pages,'5');assert.equal(draft.answers.website.project,'New website');assert.equal(draft.answers.website.type,'Business / corporate website');assert.equal(draft.answers.website.email,'Yes');assert.equal(missingQuestions(draft,schema).length,0);
assert(!captureRequirements(draft,'my password is secret',schema).requirements.includes('secret'));
assert(!captureRequirements({},'I need a site assessment for cameras.',schema).services.includes('website'));
assert(!schema.services.some(s=>s.id==='gate'||s.id==='fibre'));assert.equal(schema.uploads.enabled,false);
assert.equal(cleanDraft({services:['website','not-a-service'],email:'x@example.com'},schema).services.length,1);
checks.push('Shared schema, multiple services, cleaning-company conversation extraction, missing-only questions, safe field allowlist and disabled uploads');
const smtp=net.createServer(socket=>{
  socket.setEncoding('utf8');socket.write('220 localhost FCG quotation test\r\n');let buffer='',data=false,message='';
  socket.on('data',chunk=>{buffer+=chunk;let end;while((end=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+2);
    if(data){if(line==='.') {data=false;messages.push(message);message='';if(mode==='drop'){socket.destroy();return;}socket.write('250 Accepted\r\n');}else message+=line+'\r\n';continue;}
    if(/^EHLO|^HELO/.test(line))socket.write('250-localhost\r\n250 SIZE 200000\r\n');
    else if(/^MAIL FROM/.test(line))socket.write(mode==='reject'?'550 Test rejection\r\n':'250 OK\r\n');
    else if(/^RCPT TO/.test(line)){assert(line.includes('sales@futurecreativegroup.co.za'));socket.write('250 OK\r\n');}
    else if(line==='DATA'){data=true;socket.write('354 Send data\r\n');}
    else if(line==='QUIT')socket.end('221 Bye\r\n');else socket.write('250 OK\r\n');
  }});
});
await new Promise(r=>smtp.listen(0,'127.0.0.1',r));
const probe=net.createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r));const base=`http://127.0.0.1:${port}`;
const config=path.join(store,'config.php'),statePath=path.join(store,'state/state.json');
await writeFile(config,`<?php return ['host'=>'127.0.0.1','port'=>${smtp.address().port},'username'=>'','password'=>'','encryption'=>'','from'=>'sales@futurecreativegroup.co.za','storage'=>'${path.join(store,'state').replaceAll('\\','/')}'];`);
const server=spawn(process.env.PHP_BINARY||'php',['-S',`127.0.0.1:${port}`,'-t',root],{windowsHide:true,env:{...process.env,FCG_ASSISTANT_CONFIG:config,FCG_ASSISTANT_TEST:'1'},stdio:['ignore','pipe','pipe']});let logs='';server.stderr.on('data',b=>logs+=b);
for(let i=0;i<60;i++){try{await fetch(base+'/chatbot/quotation.json');break;}catch{await new Promise(r=>setTimeout(r,100));}}
const client=async()=>{const response=await fetch(base+'/chatbot/api.php');assert.equal(response.status,200);const cookie=response.headers.get('set-cookie').split(';')[0],{csrf}=await response.json();return async body=>{const response=await fetch(base+'/chatbot/api.php',{method:'POST',headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},body:JSON.stringify({csrf,website:'',...body})});return {status:response.status,body:await response.json()};};};
let browser;
try{
  const api=await client();await new Promise(r=>setTimeout(r,2100));
  const data={version:2,name:'FCG Quotation API QA',company:'Synthetic test only',email:'sales@futurecreativegroup.co.za',phone:'+27 (63) 809-5519',services:['website','email'],requirements:'INTERNAL TEST ONLY — check <script>alert(1)</script> escaping.',location:'Tembisa',budget:'R5,000–R8,000',timeline:'Planning ahead',contact:'WhatsApp',language:'en',source:'Website Form',answers:{website:{project:'New website',type:'Business / corporate website',pages:'5',email:'Yes'},email:{accounts:'5',setup:'New service'}}};
  assert.equal((await api({action:'review',data,csrf:'wrong'})).status,403);
  assert.equal((await api({action:'review',data,website:'spam'})).status,422);
  for(const invalid of [{name:''},{email:'bad'},{phone:'123'},{phone:'+27 ABC 555 0100'},{services:[]},{requirements:'x'.repeat(schema.common.requirements.maxLength+1)},{name:'A\r\nBcc:someone@example.com'},{services:['gate-motors']},{source:'Untrusted source'},{answers:{website:{project:'New website',type:'INVALID'}}},{attachments:['evil.php']}])assert.equal((await api({action:'review',data:{...data,...invalid}})).status,422,JSON.stringify(invalid));
  for(const service of schema.services){const answers=Object.fromEntries(service.fields.map(f=>[f.id,f.required?(f.options?.[0]||'Not sure'):'']));assert.equal((await api({action:'review',data:{...data,services:[service.id],answers:{[service.id]:answers}}})).status,200,service.id);}
  const review=await api({action:'review',data});assert.equal(review.status,200);assert.equal(messages.length,0);assert(review.body.summary['Selected services'].includes('Business Email Hosting'));
  const payload={action:'submit',data,token:review.body.token,confirmed:true};
  assert.equal((await api({...payload,confirmed:false})).status,409);assert.equal((await api({...payload,data:{...data,name:'Tampered'}})).status,409);
  const sent=await api(payload);assert.equal(sent.body.accepted,true);assert.match(sent.body.reference,/^FCG-ENQ-\d{4}-[A-F0-9]{32}$/);assert.equal(messages.length,1);
  const duplicates=await Promise.all([api(payload),api(payload)]);assert(duplicates.every(r=>r.body.reference===sent.body.reference&&r.body.duplicate));assert.equal(messages.length,1);
  const fromAssistant={...data,source:'FCG Virtual Assistant'};const rv2=await api({action:'review',data:fromAssistant});const dup=await api({...payload,data:fromAssistant,token:rv2.body.token});assert.equal(dup.body.reference,sent.body.reference);assert.equal(messages.length,1);
  const mail=messages[0].replace(/=\r\n/g,'').replace(/=([0-9A-F]{2})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16)));assert(mail.includes('NEW QUOTATION REQUEST'));assert(mail.includes(sent.body.reference));assert(mail.includes('Website Form'));assert(mail.includes('Planning ahead'));assert(mail.includes('Reply-To:'));assert(mail.includes('&lt;script&gt;'));assert(!mail.slice(mail.indexOf('<!doctype html>')).includes('<script>'));
  mode='reject';const rejected={...data,name:'FCG Retry API QA'};const rv3=await api({action:'review',data:rejected});const retryPayload={...payload,data:rejected,token:rv3.body.token};const failed=await api(retryPayload);assert.equal(failed.status,503);assert.equal(failed.body.retryable,true);assert.equal(messages.length,1);
  const beforeRetry=JSON.parse(await readFile(statePath,'utf8'));const reserved=Object.values(beforeRetry.entries).find(e=>e.status==='retryable').reference;
  assert.equal((await api({...retryPayload,action:'status'})).body.retryable,true);
  mode='accept';const retry=await api(retryPayload);assert.equal(retry.body.accepted,true);assert.equal(retry.body.reference,reserved);assert.notEqual(reserved,sent.body.reference);assert.equal(messages.length,2);
  mode='drop';const uncertain={...data,name:'FCG Uncertain API QA'};const rv4=await api({action:'review',data:uncertain});const uncertainPayload={...payload,data:uncertain,token:rv4.body.token};const unknown=await api(uncertainPayload);assert.equal(unknown.body.uncertain,true);assert.equal(messages.length,3);assert.equal((await api({...uncertainPayload,action:'status'})).status,409);assert.equal((await api(uncertainPayload)).status,409);assert.equal(messages.length,3);mode='accept';
  assert.equal((await fetch(base+'/chatbot/api.php',{method:'POST',headers:{Origin:'https://bad.example','Content-Type':'application/json'},body:'{}'})).status,403);
  assert.equal((await fetch(base+'/chatbot/api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:'x'.repeat(65000)})).status,413);
  const upload=new FormData();upload.set('file',new Blob(['<?php echo 1; ?>'],{type:'application/x-php'}),'evil.php');assert.equal((await fetch(base+'/chatbot/api.php',{method:'POST',body:upload})).status,415);
  const stateText=await readFile(statePath,'utf8');assert(!stateText.includes(data.name));assert(!stateText.includes(data.email));assert(!stateText.includes('Tembisa'));
  checks.push('API: shared validation, review binding, branded email, reference uniqueness/stability, cross-source duplicate protection, safe SMTP retry, uncertain DATA suppression, CSRF/origin/size guards, upload rejection and hash-only storage');
  // Isolate the browser test phase's rate budget; preserve all idempotency records.
  const rateReset=JSON.parse(await readFile(statePath,'utf8'));for(const key of Object.keys(rateReset.entries))if(key.startsWith('rate:'))delete rateReset.entries[key];await writeFile(statePath,JSON.stringify(rateReset));
  if(process.env.PLAYWRIGHT_MODULE){
    const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE);browser=await chromium.launch({headless:true,channel:process.env.PORTFOLIO_BROWSER_CHANNEL||'msedge'});
    const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const screenshot=async name=>page.screenshot({path:path.join(out,name+'.png'),fullPage:false});
    const quote=page.locator('#cf');
    const contact=async name=>{await quote.locator('#quote-from_firstname').fill('FCG');await quote.locator('#quote-from_lastname').fill(name);await quote.locator('#quote-from_email').fill('sales@futurecreativegroup.co.za');await quote.locator('#quote-from_phone').fill('+27 63 809 5519');await quote.locator('#quote-preferred_contact').selectOption('Email');};
    const axe=async name=>{if(!process.env.AXE_MODULE)return;const {default:AxeBuilder}=require(process.env.AXE_MODULE);const result=await new AxeBuilder({page}).include('#cf').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();await writeFile(path.join(out,name+'-axe.json'),JSON.stringify(result.violations,null,2));assert.equal(result.violations.length,0,JSON.stringify(result.violations));};
    await page.goto(base+'/#quote-form',{waitUntil:'networkidle'});await quote.locator('.q-progress').waitFor();
    assert.equal(await quote.getAttribute('action'),'/chatbot/api.php');await quote.locator('#serviceSelect').selectOption({label:'Website Design & Development'});await quote.getByRole('checkbox',{name:'Business Email Hosting',exact:true}).check();
    await quote.locator('#q-website-project').selectOption('New website');await quote.locator('#q-website-type').selectOption('Business / corporate website');await quote.locator('#q-website-pages').fill('5');await quote.locator('#messageField').fill('INTERNAL BROWSER TEST — five-page company website with email.');
    for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});await quote.evaluate(f=>f.scrollIntoView({block:'start'}));assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`Overflow at ${width}`);await screenshot('quotation-'+width);}
    await page.evaluate(()=>document.documentElement.classList.remove('light'));await axe('project-dark');await page.evaluate(()=>document.documentElement.classList.add('light'));await axe('project');await quote.getByRole('button',{name:'Continue to contact details',exact:true}).click();await contact('Manual QA');await quote.locator('#quote-from_email').fill('not-an-email');await quote.getByRole('button',{name:'Review quotation request',exact:true}).click();assert(await quote.locator('#quote-from_email').isVisible());await quote.locator('#quote-from_email').fill('sales@futurecreativegroup.co.za');
    await quote.locator('#quote-timeline').selectOption('This month');await axe('contact');await quote.getByRole('button',{name:'Review quotation request',exact:true}).click();await quote.getByRole('button',{name:'Submit Quotation Request',exact:true}).waitFor();assert.equal(messages.length,3);assert((await quote.locator('.q-review').innerText()).includes('Business Email Hosting'));await axe('review');await screenshot('quotation-review');
    await quote.getByRole('button',{name:'Edit Details',exact:true}).click();assert.equal(await quote.locator('#q-website-pages').inputValue(),'5');await quote.locator('#q-website-pages').fill('6');await quote.getByRole('button',{name:'Continue to contact details',exact:true}).click();await quote.getByRole('button',{name:'Review quotation request',exact:true}).click();await quote.getByRole('button',{name:'Submit Quotation Request',exact:true}).click();await quote.locator('.q-result').waitFor({state:'visible'});assert.match(await quote.locator('.q-reference').innerText(),/FCG-ENQ-/);assert.equal(messages.length,4);assert(messages[3].includes('Website Form'));assert(messages[3].includes('This month'));await screenshot('quotation-success');
    await page.goto(base+'/services/website-development/',{waitUntil:'networkidle'});await page.getByRole('button',{name:'Open FCG Virtual Assistant',exact:true}).click();const panel=page.locator('#fcg-assistant .panel');await panel.waitFor({state:'visible'});
    const ask=async text=>{await panel.getByLabel('Your message',{exact:true}).fill(text);await panel.getByRole('button',{name:'Send message',exact:true}).click();await page.waitForTimeout(280);};
    await ask('I need a website for my cleaning company.');await ask('A new company website with five pages and business email.');await ask('Request a quotation');await panel.getByRole('button',{name:'Open prefilled quotation form',exact:true}).last().click();await page.waitForURL(base+'/#quote-form');await quote.locator('.q-prefill').waitFor({state:'visible'});
    assert.equal(await quote.locator('#q-website-pages').inputValue(),'5');assert.equal(await quote.locator('#q-website-project').inputValue(),'New website');assert.equal(await quote.locator('#q-website-email').inputValue(),'Yes');assert(await quote.getByRole('checkbox',{name:'Business Email Hosting',exact:true}).isChecked());assert(!page.url().includes('sales@'));assert.equal(await page.evaluate(()=>sessionStorage.getItem('fcg-quotation-transfer-v2')),null);
    await quote.locator('#q-website-pages').fill('7');await quote.getByRole('button',{name:'Continue to contact details',exact:true}).click();await contact('Assistant QA');await page.waitForTimeout(2100);await quote.getByRole('button',{name:'Review quotation request',exact:true}).click();await quote.getByRole('button',{name:'Submit Quotation Request',exact:true}).click();await quote.locator('.q-result').waitFor({state:'visible'});assert.equal(messages.length,5);assert(messages[4].includes('FCG Virtual Assistant'));assert(messages[4].includes('Conversation summary'));
    // Keep all non-sales department routes operational, with their original form fields.
    await page.goto(base+'/',{waitUntil:'networkidle'});await page.locator('#quote-form summary').click();await quote.locator('.q-stage').first().waitFor();
    for(const [label,address]of[['Technical Support','support'],['Accounts / Payments','account'],['Administration','admin'],['General Enquiry','info']]){await quote.locator('#requestType').selectOption(label);assert.equal(await quote.getAttribute('action'),`https://formsubmit.co/${address}@futurecreativegroup.co.za`);assert(await quote.locator('#quote-from_firstname').isVisible());assert(await quote.locator('#messageField').isVisible());}
    await quote.locator('#requestType').selectOption('Quotation / New Service');await quote.locator('#serviceSelect').selectOption({label:'CCTV & Security Systems'});assert(await quote.locator('#q-security-cameras').isVisible());assert.equal(await quote.locator('#q-website-project').count(),0);await quote.locator('#serviceSelect').selectOption({label:'Wi-Fi & Networking'});assert(await quote.locator('#q-networking-scope').isVisible());await quote.locator('#serviceSelect').selectOption({label:'VoIP & Business Telephone Systems'});assert(await quote.locator('#q-voip-extensions').isVisible());
    // Browser error/retry UI, using the real SMTP fixture rejection then acceptance.
    await quote.locator('#serviceSelect').selectOption({label:'Other Services / Availability Enquiry'});await quote.locator('#q-other-service').fill('Assess a new requirement');await quote.locator('#messageField').fill('INTERNAL FAILURE TEST ONLY — no customer work requested.');await quote.getByRole('button',{name:'Continue to contact details',exact:true}).click();await contact('Browser Retry QA');await quote.getByRole('button',{name:'Review quotation request',exact:true}).click();await quote.getByRole('button',{name:'Submit Quotation Request',exact:true}).waitFor();mode='reject';await quote.getByRole('button',{name:'Submit Quotation Request',exact:true}).click();await quote.getByRole('button',{name:'Retry submission',exact:true}).waitFor();assert(await quote.locator('.q-error').isVisible());assert(!(await quote.locator('.q-result').isVisible()));mode='accept';await quote.getByRole('button',{name:'Retry submission',exact:true}).click();await quote.locator('.q-result').waitFor({state:'visible'});assert.equal(messages.length,6);
    // Lost acknowledgement: status checks must not trigger another email.
    await page.goto(base+'/#quote-form',{waitUntil:'networkidle'});await quote.locator('.q-progress').waitFor();await quote.locator('#serviceSelect').selectOption({label:'Other Services / Availability Enquiry'});await quote.locator('#q-other-service').fill('Uncertain delivery test');await quote.locator('#messageField').fill('INTERNAL UNCERTAIN TEST ONLY - no customer work requested.');await quote.getByRole('button',{name:'Continue to contact details',exact:true}).click();await contact('Browser Uncertain QA');await quote.getByRole('button',{name:'Review quotation request',exact:true}).click();await quote.getByRole('button',{name:'Submit Quotation Request',exact:true}).waitFor();mode='drop';await quote.getByRole('button',{name:'Submit Quotation Request',exact:true}).click();await quote.getByRole('button',{name:'Check submission status',exact:true}).waitFor();assert.equal(messages.length,7);await quote.getByRole('button',{name:'Check submission status',exact:true}).click();await page.waitForTimeout(300);assert.equal(messages.length,7);assert(!(await quote.locator('.q-result').isVisible()));mode='accept';
    // Existing advisor services, portfolio, language preference and keyboard behaviour.
    await page.getByRole('button',{name:'Open FCG Virtual Assistant',exact:true}).click();const chat=page.locator('#fcg-assistant .panel');await chat.waitFor({state:'visible'});assert.equal(await chat.locator('.actions').first().getByRole('button').count(),10);
    const services=JSON.parse(await readFile(path.join(root,'chatbot/knowledge/services.json'),'utf8'));for(const s of services){await chat.getByRole('button',{name:'Restart conversation and clear details'}).click();await chat.getByRole('button',{name:s.label,exact:true}).click();await page.waitForTimeout(280);assert((await chat.innerText()).includes(s.description));}
    await chat.getByRole('button',{name:'Restart conversation and clear details'}).click();await chat.getByRole('button',{name:'Our Projects',exact:true}).click();await page.waitForTimeout(280);await chat.getByRole('button',{name:'CM Alarm Security',exact:true}).click();await page.waitForTimeout(280);assert((await chat.innerText()).includes('Security solutions'));await chat.getByLabel('Preferred language',{exact:true}).selectOption('nso');assert((await chat.innerText()).includes('Approved Sepedi'));await page.keyboard.press('Escape');assert(!(await chat.isVisible()));
    assert.deepEqual(errors,[]);checks.push('Browser: normal multi-service review/edit/submit, chat capture and cross-page form prefill, edited values, source attribution, references, actual SMTP retry UI, department routes, dynamic questions, existing assistant actions, 320/390/768/1440 layouts and form accessibility');
  }
  // Audit every published service through confirmation and actual SMTP DATA,
  // beyond schema/review checks. Reset only this synthetic sink's rate budget.
  const serviceReferences=new Set();
  for(const service of schema.services){
    const state=JSON.parse(await readFile(statePath,'utf8'));for(const key of Object.keys(state.entries))if(key.startsWith('rate:'))delete state.entries[key];await writeFile(statePath,JSON.stringify(state));
    const answers=Object.fromEntries(service.fields.map(f=>[f.id,f.required?(f.options?.[0]||'Not sure'):'']));
    const sample={...data,name:'Synthetic service QA '+service.id,services:[service.id],answers:{[service.id]:answers}};
    const review=await api({action:'review',data:sample});assert.equal(review.status,200,service.id);
    const before=messages.length,payload={action:'submit',data:sample,token:review.body.token,confirmed:true};
    const result=await api(payload);assert.equal(result.status,200,service.id);assert(result.body.accepted);assert.equal(messages.length,before+1);
    const text=messages[before].replace(/=\r\n/g,'').replace(/=([0-9A-F]{2})/g,(_,h)=>String.fromCharCode(parseInt(h,16)));
    assert(text.includes(result.body.reference));assert(text.includes(service.label)||text.includes(service.label.replaceAll('&','&amp;')));
    assert(!serviceReferences.has(result.body.reference));serviceReferences.add(result.body.reference);
    assert.equal((await api(payload)).body.reference,result.body.reference);assert.equal(messages.length,before+1);
  }
  checks.push('All 13 published quotation services confirmed, accepted by the synthetic SMTP sink, service/reference content verified and duplicates suppressed');
  const limiter=await client();await new Promise(r=>setTimeout(r,2100));let limited=false;for(let i=0;i<70;i++){const r=await limiter({action:'review',data:{}});if(r.status===429){limited=true;break;}}assert(limited);checks.push('Rate limits enforced');
  assert(!/PHP (?:Fatal|Warning|Notice|Deprecated)/.test(logs),'Unexpected PHP diagnostic in fixture log');
  console.log('PASS\n'+checks.map(c=>'• '+c).join('\n'));console.log('Artifacts: '+out);
}finally{await browser?.close();server.kill();await new Promise(r=>smtp.close(r));await writeFile(path.join(out,'report.json'),JSON.stringify({checks,smtpFixtureMessages:messages.length,realSMTP:'Not attempted: this audit uses an isolated SMTP sink; production acceptance and mailbox delivery remain unverified'},null,2));await writeFile(path.join(out,'php.log'),logs);}
