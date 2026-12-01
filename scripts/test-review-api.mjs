import assert from 'node:assert/strict';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fixture,feedback,evidence} from './review-test-fixture.mjs';

const f=await fixture(),checks=[];
const decode=s=>s.replace(/=\r\n/g,'').replace(/=([0-9A-F]{2})/g,(_,x)=>String.fromCharCode(parseInt(x,16)));
try{
 const a=await f.client(),b=await f.client(),data=feedback();
 assert.equal((await a({action:'review',data})).status,422,'Two-second spam delay');
 await new Promise(r=>setTimeout(r,2100));
 const invalid=[
  {name:''},{name:1},{name:'Bad\r\nBcc: bad@example.com'},{email:'invalid'},{email:'Bad\r\nBcc: x@y.com'},
  {phone:'123'},{phone:'++27123456789'},{review:''},{review:'Too short'},{review:'x'.repeat(3001)},{review:'😀'.repeat(3001)},
  {review:'Visit https://example.com to see more about this service.'},{review:'Contact us at hello@example.com for these results.'},{review:'Please [click here](evil) for the testimonial details.'},
  {rating:0},{rating:6},{rating:4.5},{rating:'5'},{service:'unknown'},{service:['website']},{serviceDate:'2026-13'},{serviceDate:'9999-01'},{serviceDate:'1899-12'},
  {recommend:'sometimes'},{contactConsent:false},{contactConsent:'true'},{publicationConsent:'true'},{publicationConsent:null},{acknowledgement:'false'},
  {recipient:'evil@example.com'},{attachments:['file']},{display:{mode:'anonymous',showCompany:true,logoRequested:false}},
  {display:{mode:'full',showCompany:false,logoRequested:true}},{display:{mode:'company',showCompany:false,logoRequested:false}},
  {display:{mode:'anonymous',showCompany:false,logoRequested:false,approved:true}},{company:'',display:{mode:'company',showCompany:true,logoRequested:false}},
 ];
 for(const change of invalid){const r=await a({action:'review',data:{...data,...change}});assert.equal(r.status,422,JSON.stringify(change)+' '+JSON.stringify(r));}
 checks.push('Required fields, Unicode lengths, optional rating, contact and date types, URL abuse, unknown keys, consent and display constraints');
 assert.equal((await a({action:'review',data,csrf:'wrong'})).status,403);
 assert.equal((await a({action:'review',data,website:'bot'})).status,422);
 assert.equal((await a({action:'review',data},{headers:{Origin:'https://evil.example'}})).status,403);
 assert.equal((await a({action:'review',data},{headers:{'Sec-Fetch-Site':'cross-site'}})).status,403);
 await f.resetRates();
 const minimal={...data};for(const key of ['company','phone','projectReference','rating','serviceDate','recommend','publicationConsent'])delete minimal[key];
 assert.equal((await a({action:'review',data:minimal})).status,200);
 for(const rating of [1,2,3,4,5,null])assert.equal((await a({action:'review',data:{...data,rating}})).status,200);
 for(const mode of ['full','first','company','anonymous']){
  const r=await a({action:'review',data:{...data,publicationConsent:true,display:{mode,showCompany:mode==='company',logoRequested:false}}});
  assert.equal(r.status,200,JSON.stringify(r));
 }
 assert.equal(f.messages.length,0);
 checks.push('All display choices and optional rating work; review preview never sends or verifies feedback; CSRF/origin/honeypot protections');
 let review=await a({action:'review',data});
 assert.equal(review.status,200,JSON.stringify(review));
 assert.match(review.body.summary['Publication permission'],/NOT GIVEN/);
 assert.match(review.body.summary['Moderation status'],/pending/);
 let payload={action:'submit',data,token:review.body.token,confirmed:true};
 assert.equal((await a({...payload,confirmed:false})).status,409);
 assert.equal((await b(payload)).status,409);
 assert.equal((await a({...payload,data:{...data,review:'Changed feedback after review requires another preview.'}})).status,409);
 const accepted=await a(payload);
 assert.equal(accepted.status,200,JSON.stringify(accepted));
 assert.equal(accepted.body.accepted,true);assert.match(accepted.body.reference,/^FCG-REV-[0-9]{4}-[A-F0-9]{32}$/);
 assert.match(accepted.body.status,/pending verification/);assert.equal(accepted.body.acknowledgement,'accepted');assert.equal(f.messages.length,2);
 assert.equal((await a(payload)).body.reference,accepted.body.reference);
 assert.equal((await a({...payload,action:'status'})).body.reference,accepted.body.reference);
 const duplicateData={...data,email:'CUSTOMER@EXAMPLE.COM',phone:'(27) 63 809 5519',acknowledgement:false};
 review=await b({action:'review',data:duplicateData});
 const duplicate=await b({action:'submit',data:duplicateData,token:review.body.token,confirmed:true});
 assert.equal(duplicate.body.reference,accepted.body.reference);assert.equal(f.messages.length,2);
 const primary=decode(f.messages[0]),ack=decode(f.messages[1]);
 assert(primary.includes('NEW CUSTOMER REVIEW | '+accepted.body.reference+' | VERIFICATION REQUIRED'));
 assert(primary.includes('&lt;script&gt;'));assert(primary.includes('NOT GIVEN'));assert(primary.includes(data.projectReference));
 assert(ack.includes(accepted.body.reference));assert(!ack.includes(data.projectReference));
 assert(f.recipients[0].includes('sales@futurecreativegroup.co.za'));assert(f.recipients[1].includes('customer@example.com'));
 checks.push('Private feedback accepted without publication permission, explicit unchanged review, exact subject, escaped mail, stable cross-session dedupe and private-minimal acknowledgement');

 async function newPayload(name){const data=feedback({name,acknowledgement:false}),review=await a({action:'review',data});assert.equal(review.status,200,JSON.stringify(review));return {action:'submit',data,token:review.body.token,confirmed:true};}
 await f.resetRates();f.setMode('reject');payload=await newPayload('Retry fixture');
 let r=await a(payload);assert.equal(r.status,503);assert.equal(r.body.retryable,true);const ref=r.body.reference;
 assert.equal((await a({...payload,action:'status'})).body.status,'retryable');
 f.setMode('accept');r=await a(payload);assert(r.body.accepted);assert.equal(r.body.reference,ref);
 checks.push('SMTP rejection permits explicit retry with the same reference');

 await f.resetRates();f.setMode('ack-reject');const ackData=feedback({name:'Acknowledgement failure fixture'});review=await a({action:'review',data:ackData});payload={action:'submit',data:ackData,token:review.body.token,confirmed:true};
 r=await a(payload);assert(r.body.accepted);assert.equal(r.body.acknowledgement,'failed');const ackCount=f.messages.length;assert((await a(payload)).body.accepted);assert.equal(f.messages.length,ackCount);
 checks.push('Acknowledgement rejection never resends the accepted primary');

 await f.resetRates();f.setMode('drop');payload=await newPayload('Uncertain DATA fixture');
 r=await a(payload);assert.equal(r.status,503);assert.equal(r.body.uncertain,true);const uncertainCount=f.messages.length;
 f.setMode('accept');assert((await a(payload)).body.uncertain);assert((await a({...payload,action:'status'})).body.uncertain);assert.equal(f.messages.length,uncertainCount);
 checks.push('Uncertain DATA acceptance blocks repeated sends and status cannot claim success');

 await f.resetRates();f.setMode('reject');payload=await newPayload('Exhaustion fixture');
 const failures=[];for(let i=0;i<3;i++)failures.push(await a(payload));
 assert.equal(new Set(failures.map(r=>r.body.reference)).size,1);r=await a(payload);assert.equal(r.status,409);assert.equal(r.body.retryable,false);assert.equal(r.body.uncertain,false);f.setMode('accept');
 checks.push('Bounded rejection retries retain one reference and stop after three attempts');

 await f.resetRates();const privateConfig=path.join(f.store,'config.php'),original=await readFile(privateConfig,'utf8');
 await writeFile(privateConfig,original.replace("'host'=>","'reviews_recipient'=>'review-fixture@example.com','host'=>"));
 payload=await newPayload('Configured recipient fixture');r=await a(payload);assert(r.body.accepted);assert(f.recipients.at(-1).includes('review-fixture@example.com'));
 await writeFile(privateConfig,original.replace("'host'=>","'reviews_recipient'=>'','review_acknowledgement'=>false,'host'=>"));
 const noAckData=feedback({name:'Configured acknowledgement fixture'});review=await a({action:'review',data:noAckData});r=await a({action:'submit',data:noAckData,token:review.body.token,confirmed:true});assert(r.body.accepted);assert.equal(r.body.acknowledgement,'not_requested');assert(f.recipients.at(-1).includes('sales@futurecreativegroup.co.za'));
 await writeFile(privateConfig,original);
 checks.push('Private configured review recipient, empty fallback and acknowledgement setting are server-controlled');

 const ledgerText=await readFile(path.join(f.store,'state/reviews/receipts.json'),'utf8'),ledger=JSON.parse(ledgerText);
 for(const secret of [data.name,data.email,data.company,data.projectReference,data.review])assert(!ledgerText.includes(secret));
 assert(Object.values(ledger.entries).some(e=>e.status==='accepted'));
 assert.deepEqual((await readdir(path.join(f.store,'state/reviews'))).sort(),['ledger.lock','receipts.json']);
 assert(!/PHP (?:Fatal|Warning|Notice|Deprecated)/.test(f.logs()),f.logs());
 for(const secret of [data.email,data.review,data.projectReference])assert(!f.logs().includes(secret));
 for(const helper of ['review-server','review-cleanup'])for(const method of ['GET','HEAD','POST']){const r=await fetch(f.base+'/chatbot/'+helper+'.php',{method});assert.equal(r.status,403);assert.equal(await r.text(),'');}
 assert.equal((await fetch(f.base+'/chatbot/reviews/receipts.json')).status,404);
 checks.push('Hash-only private receipt state, no raw contact/feedback in logs, no upload queue, direct helper and public receipt access rejected');

 await f.resetRates();
 for(let i=0;i<5;i++){payload=await newPayload('Quota fixture '+i);assert.equal((await a(payload)).body.accepted,true);}
 payload=await newPayload('Quota fixture blocked');r=await a(payload);assert.equal(r.status,429);assert.equal(r.body.retryable,true);
 checks.push('Existing shared five-submission hourly quota is preserved');
 await evidence('api',{status:'PASS',checks,syntheticMessages:f.messages.length,transport:'Isolated local SMTP only',productionMailSent:false});
 console.log('PASS: '+checks.length+' review API/security/reliability groups (isolated SMTP only).');
}finally{await f.close();}
