import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,cp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {captureRequirements,missingQuestions,cleanDraft} from '../chatbot/quotation.mjs';
import {calculate,defaults,quotationAnswers} from '../chatbot/estimator.mjs';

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
const isolated=path.join(store,'public');await mkdir(isolated);await cp(path.join(root,'chatbot'),path.join(isolated,'chatbot'),{recursive:true});
const config=path.join(store,'config.php'),statePath=path.join(store,'state/state.json');
await writeFile(config,`<?php return ['host'=>'127.0.0.1','port'=>${smtp.address().port},'username'=>'','password'=>'','encryption'=>'','autoload'=>'${path.join(root,'fcgportal/vendor/autoload.php').replaceAll('\\','/')}','from'=>'sales@futurecreativegroup.co.za','storage'=>'${path.join(store,'state').replaceAll('\\','/')}'];`);
const server=spawn(process.env.PHP_BINARY||'php',['-S',`127.0.0.1:${port}`,'-t',isolated],{windowsHide:true,env:{...process.env,FCG_ASSISTANT_CONFIG:config,FCG_ASSISTANT_TEST:'1'},stdio:['ignore','pipe','pipe']});let logs='';server.stderr.on('data',b=>logs+=b);
for(let i=0;i<60;i++){try{await fetch(base+'/chatbot/quotation.json');break;}catch{await new Promise(r=>setTimeout(r,100));}}
const client=async()=>{const response=await fetch(base+'/chatbot/api.php');assert.equal(response.status,200);const cookie=response.headers.get('set-cookie').split(';')[0],{csrf}=await response.json();return async body=>{const response=await fetch(base+'/chatbot/api.php',{method:'POST',headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},body:JSON.stringify({csrf,website:'',...body})});return {status:response.status,body:await response.json()};};};

const pricingPath=path.join(isolated,'chatbot/estimator-pricing.json'),pricing=JSON.parse(await readFile(pricingPath,'utf8'));
const makeData=(kind,values={})=>{const configuration={...defaults(pricing,kind),...values},result=calculate(pricing,kind,configuration),service=kind==='website'?'website':'security';return {version:2,name:'FCG '+kind+' Estimator QA',company:'Synthetic fixture only',email:'sales@futurecreativegroup.co.za',phone:'+27 63 809 5519',services:[service],requirements:'INTERNAL FIXTURE TEST ONLY - review selected estimator configuration.',location:kind==='cctv'?configuration.city:'Tembisa',budget:'',timeline:'Planning ahead',contact:'Email',language:'en',source:'Price Estimator',answers:{[service]:quotationAnswers(result)},estimator:{version:1,kind,configuration}};};
try{
 const api=await client();await new Promise(r=>setTimeout(r,2100));
 const web=makeData('website',{pages:12,features:['gallery','contact'],hosting:'new',domain:'new',email:'yes',maintenance:'yes',timeframe:'urgent'}),cctv=makeData('cctv',{system:'ip',cameras:8,channels:8,recorderType:'nvr',city:'Tembisa',cableMeters:150,storeys:'multi',storage:'30',ups:true});
 for(const invalid of [
  {...web,estimator:{...web.estimator,amountCents:1}},
  {...web,estimator:{...web.estimator,configuration:{...web.estimator.configuration,amountCents:1}}},
  {...web,answers:{website:{...web.answers.website,pages:'1'}}},
  {...web,estimator:undefined},
  {...cctv,estimator:{...cctv.estimator,configuration:{...cctv.estimator.configuration,recorderType:'dvr'}}},
  {...cctv,estimator:{...cctv.estimator,configuration:{...cctv.estimator.configuration,channels:4}}},
  {...cctv,location:'Changed outside configuration'}
 ]){const r=await api({action:'review',data:invalid});assert.equal(r.status,422,JSON.stringify(r));}
 assert.equal((await api({action:'review',data:web,csrf:'wrong'})).status,403);assert.equal((await api({action:'review',data:web,website:'spam'})).status,422);assert.equal(messages.length,0);
 let review=await api({action:'review',data:web});assert.equal(review.status,200,JSON.stringify(review));assert.equal(review.body.summary[schema.common.source.label],'Price Estimator');assert.equal(review.body.summary['One-time known items'],'From R2,999.00');assert(review.body.summary['Items requiring quotation'].includes('additional pages'));assert.equal(messages.length,0);
 // An admin price change after review invalidates submission; no changed amount can bypass review.
 pricing.website.packages[0].amountCents+=100;await writeFile(pricingPath,JSON.stringify(pricing));assert.equal((await api({action:'submit',data:web,token:review.body.token,confirmed:true})).status,409);assert.equal(messages.length,0);
 review=await api({action:'review',data:web});assert.equal(review.body.summary['One-time known items'],'From R3,000.00');let payload={action:'submit',data:web,token:review.body.token,confirmed:true};let sent=await api(payload);assert.equal(sent.body.accepted,true,JSON.stringify(sent));assert.match(sent.body.reference,/^FCG-ENQ-/);assert.equal(messages.length,1);
 // Status uses a server-held snapshot after another price revision. Re-review still deduplicates.
 pricing.website.packages[0].amountCents+=100;await writeFile(pricingPath,JSON.stringify(pricing));let status=await api({...payload,action:'status'});assert.equal(status.body.reference,sent.body.reference);assert.equal(status.body.accepted,true);
 review=await api({action:'review',data:web});let duplicate=await api({...payload,token:review.body.token});assert.equal(duplicate.body.reference,sent.body.reference);assert(duplicate.body.duplicate);assert.equal(messages.length,1);
 review=await api({action:'review',data:cctv});assert.equal(review.status,200,JSON.stringify(review));assert.equal(review.body.summary['One-time known items'],'From R8,999.00');assert(review.body.summary['Site assessment'].includes('Multi-storey'));assert(review.body.summary['Storage / retention notice'].includes('not guarantees'));payload={action:'submit',data:cctv,token:review.body.token,confirmed:true};sent=await api(payload);assert(sent.body.accepted);assert.equal(messages.length,2);assert.equal((await api(payload)).body.reference,sent.body.reference);assert.equal(messages.length,2);
 const decode=raw=>raw.replace(/=\r\n/g,'').replace(/=([0-9A-F]{2})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
 for(const [i,subject]of ['WEBSITE ESTIMATE ENQUIRY','CCTV ESTIMATE ENQUIRY'].entries()){const mail=decode(messages[i]);assert(mail.includes(subject));assert(mail.includes('Price Estimator'));assert(mail.includes('customer-selected options'));assert(mail.includes('VAT treatment is not stated'));assert(mail.includes('Quotation required')||mail.includes('quotation'));assert(mail.includes('Reply-To:'));assert(mail.includes('FCG-ENQ-'));}
 const booking={version:1,name:'FCG Estimator Booking QA',company:'Synthetic fixture only',email:'sales@futurecreativegroup.co.za',phone:'+27 63 809 5519',type:'On-Site Assessment',services:['security'],requirements:'INTERNAL FIXTURE - assess the linked CCTV estimator requirements.',preferredDate:'2026-12-01',period:'Flexible',contact:'Email',city:'Tembisa',province:'Gauteng',address:'Synthetic site address for fixture only',property:'Residential',source:'Price Estimator',language:'en',acknowledgement:false,estimator:cctv.estimator};
 review=await api({action:'review',kind:'booking',data:booking});assert.equal(review.status,200,JSON.stringify(review));assert.equal(review.body.summary.Estimator,'CCTV Installation');sent=await api({action:'submit',kind:'booking',data:booking,token:review.body.token,confirmed:true});assert(sent.body.accepted,JSON.stringify(sent));assert.match(sent.body.reference,/^FCG-BKG-/);assert.equal(messages.length,3);assert(decode(messages[2]).includes('Price Estimator'));
 mode='reject';const retryData={...web,name:'FCG Estimator Retry QA'};review=await api({action:'review',data:retryData});payload={action:'submit',data:retryData,token:review.body.token,confirmed:true};assert((await api(payload)).body.retryable);assert.equal(messages.length,3);mode='accept';sent=await api(payload);assert(sent.body.accepted);assert.equal(messages.length,4);
 const reset=JSON.parse(await readFile(statePath,'utf8'));for(const key of Object.keys(reset.entries))if(key.startsWith('rate:'))delete reset.entries[key];await writeFile(statePath,JSON.stringify(reset));
 mode='drop';const uncertain={...web,name:'FCG Estimator Uncertain QA'};review=await api({action:'review',data:uncertain});payload={action:'submit',data:uncertain,token:review.body.token,confirmed:true};assert((await api(payload)).body.uncertain);assert.equal(messages.length,5);assert((await api({...payload,action:'status'})).body.uncertain);assert.equal(messages.length,5);
 assert(!/PHP (?:Fatal|Warning|Notice|Deprecated)/.test(logs));const state=await readFile(statePath,'utf8');assert(!state.includes(web.email));assert(!state.includes('Tembisa'));
 checks.push('Server recalculation, malformed/price/answer tamper rejection, source attribution, changed-price review invalidation, status after price change, duplicate prevention across price revisions, two branded estimate emails, linked assessment booking, safe retry, uncertain SMTP suppression, no PII in dedupe storage');
 console.log(JSON.stringify({checks,smtpFixtureMessages:messages.length,liveSMTPAttempted:false,inboxReceiptVerified:false,isolatedPricingMutations:true}));
}finally{server.kill();await new Promise(r=>smtp.close(r));await writeFile(path.join(out,'estimator-api-report.json'),JSON.stringify({checks,smtpFixtureMessages:messages.length,liveSMTPAttempted:false,inboxReceiptVerified:false},null,2));await writeFile(path.join(out,'estimator-api-php.log'),logs);}
