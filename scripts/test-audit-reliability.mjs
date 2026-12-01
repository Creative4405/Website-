// Synthetic browser regressions from the full website audit. No external POSTs.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {defaults} from '../chatbot/estimator.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765',out=process.env.AUDIT_QA_DIR;
assert(out,'Set AUDIT_QA_DIR outside the public website');await mkdir(out,{recursive:true});
const baseline=process.env.AUDIT_RECORD_BASELINE==='1',rows=[];
const browser=await chromium.launch({headless:true,channel:'msedge'});
async function check(name,fn){try{await fn();rows.push({name,status:'PASS'});}catch(e){rows.push({name,status:'FAIL',error:e.message});}}
try{
 const context=await browser.newContext({reducedMotion:'reduce'});
 await context.route('**/*',r=>r.request().method()==='POST'&&!r.request().url().startsWith(base)?r.abort():r.continue());
 const page=await context.newPage();
 await check('VoIP review renders customer markup as literal text',async()=>{
  await page.goto(base+'/voip-signup.html');
  await page.evaluate(()=>{document.getElementById('cN').value='<b data-audit-injected>synthetic</b>';buildReview();});
  assert.equal(await page.locator('#rv [data-audit-injected]').count(),0);
  assert((await page.locator('#rv').textContent()).includes('<b data-audit-injected>synthetic</b>'));
 });
 await check('VoIP light-theme headings retain contrast against hero and review-card surfaces',async()=>{
  await page.evaluate(()=>document.documentElement.classList.add('light'));
  const ratios=await page.evaluate(()=>{
   const rgb=value=>(value.match(/rgba?\(([^)]+)\)/)?.[1]||'0,0,0').split(',').slice(0,3).map(Number);
   const luminance=color=>rgb(color).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
   return [['.hero h1','.hero'],['#s6 .cdh h2','#s6 .cd']].map(([text,surface])=>{const a=luminance(getComputedStyle(document.querySelector(text)).color),style=getComputedStyle(document.querySelector(surface)),b=luminance(style.backgroundImage==='none'?style.backgroundColor:style.backgroundImage);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);});
  });
  assert(ratios.every(r=>r>=3),'Large heading contrast below 3:1: '+ratios.join(', '));
 });
 await check('VoIP one click selects one add-on; keyboard toggling stays consistent',async()=>{
  await page.evaluate(()=>goto(3));await page.locator('.ch').first().click();
  let state=await page.evaluate(()=>({selected:S.features.length,checked:document.querySelector('.ch input').checked}));
  assert.deepEqual(state,{selected:1,checked:true});
  await page.locator('.ch input').first().focus();await page.keyboard.press('Space');
  state=await page.evaluate(()=>({selected:S.features.length,checked:document.querySelector('.ch input').checked}));
  assert.deepEqual(state,{selected:0,checked:false});
 });
 await check('VoIP repeated submit creates only one provider navigation',async()=>{
  await page.evaluate(()=>{
   Object.assign(S,{pkg:'Synthetic QA package',pkgP:'Enquiry only',payment:'EFT Bank Transfer'});
   for(const [id,value]of Object.entries({cN:'Synthetic QA',ctN:'QA Test',em:'qa@example.test',ph:'+27115550100',ad:'Synthetic address only',idN:'QA-NOT-AN-ID',bT:'Private Company (Pty) Ltd'})){const e=document.getElementById(id);if(e.tagName==='SELECT')e.selectedIndex=1;else e.value=value;}
   window.auditSubmits=0;HTMLFormElement.prototype.submit=function(){window.auditSubmits++;};doSubmit();doSubmit();
  });
  assert.equal(await page.evaluate(()=>window.auditSubmits),1);
 });
 await check('VoIP return URL never claims verified application or mailbox acceptance',async()=>{
  await page.goto(base+'/voip-signup.html?submitted=FCG-ABC123');
  const visible=await page.locator('#suc').isVisible();
  if(visible)assert(!/application has been received|already reviewing|successfully submitted/i.test(await page.locator('#suc').textContent()));
 });
 await check('Phone catalogue provider rejection preserves customer details and basket',async()=>{
  await page.goto(base+'/phone-catalogue/');
  await page.evaluate(async()=>{
   addToQuote(products[0].id,1);
   for(const [id,value]of Object.entries({'quote-full-name':'Synthetic QA','quote-company':'QA only','quote-email':'qa@example.test','quote-phone':'+27115550100','quote-location':'Synthetic test','quote-notes':'Synthetic fixture only; do not fulfil.'}))document.getElementById(id).value=value;
   for(const id of ['quote-setup','quote-contact-method'])document.getElementById(id).selectedIndex=1;
   document.getElementById('quote-price-confirm').checked=true;
   window.auditProviderCalls=0;const original=window.fetch;window.fetch=async()=>{window.auditProviderCalls++;return new Response(JSON.stringify({success:false,message:'Synthetic provider rejection'}),{status:200,headers:{'Content-Type':'application/json'}});};
   try{await submitQuoteRequest({preventDefault(){}});}finally{window.fetch=original;}
  });
  assert.equal(await page.evaluate(()=>window.auditProviderCalls),1);
  assert.equal(await page.locator('#quote-email').inputValue(),'qa@example.test');
  assert.equal(await page.evaluate(()=>quoteBasket.length),1);
  assert(!await page.locator('#quote-success').evaluate(n=>n.classList.contains('show')));
  assert.equal(await page.locator('#quote-submit').isDisabled(),false);
 });
 await check('Phone catalogue filters, comparison, gallery, basket and modal closing',async()=>{
  await page.goto(base+'/phone-catalogue/');
  await page.evaluate(()=>localStorage.clear());await page.reload();
  await page.locator('#catalogue-search').fill('__synthetic_no_match__');assert(await page.locator('.empty-state').isVisible());await page.locator('#catalogue-search').fill('');
  await page.locator('#catalogue-sort').selectOption({index:1});
  await page.locator('#catalogue-grid .compare-check').nth(0).check();await page.locator('#catalogue-grid .compare-check').nth(1).check();
  await page.locator('#'+await page.evaluate(()=>compareBtn.id)).click();await page.locator('#clear-compare').click();assert.equal(await page.evaluate(()=>state.compare.length),0);
  await page.locator('#catalogue-grid .details-btn').first().click();assert.equal(await page.locator('#product-modal').getAttribute('aria-hidden'),'false');
  await page.locator('#modal-qty-plus').click();assert.equal(await page.locator('#modal-quote-qty').inputValue(),'2');
  const next=page.locator('.gallery-next');if(await next.isVisible())await next.click();await page.keyboard.press('Escape');assert.equal(await page.locator('#product-modal').getAttribute('aria-hidden'),'true');
  await page.locator('#catalogue-grid .add-quote-btn').first().click();await page.locator('[data-open-quote]').first().click();assert.equal(await page.locator('#quote-modal').getAttribute('aria-hidden'),'false');
  await page.locator('[data-qty-plus]').first().click();assert.equal(await page.locator('[data-qty-input]').first().inputValue(),'2');await page.locator('[data-qty-minus]').first().click();assert.equal(await page.locator('[data-qty-input]').first().inputValue(),'1');
  await page.locator('[data-remove-item]').first().click();assert(await page.locator('#quote-empty').isVisible());await page.keyboard.press('Escape');assert.equal(await page.locator('#quote-modal').getAttribute('aria-hidden'),'true');
 });
 await check('Catalogue mobile theme and navigation controls stay inside the viewport',async()=>{
  await page.goto(base+'/phone-catalogue/');
  for(const width of [320,390,540,768]){
   await page.setViewportSize({width,height:844});
   for(const id of ['theme-toggle','hbg']){const box=await page.locator('#'+id).boundingBox();assert(box&&box.x>=0&&box.x+box.width<=width,id+' outside viewport at '+width);}
   const before=await page.evaluate(()=>document.documentElement.classList.contains('light'));await page.locator('#theme-toggle').click();assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('light')),!before);
  }
  await page.setViewportSize({width:1280,height:720});
 });
 await check('Without JavaScript, contact form explains general routing and prevents wrong-department selection',async()=>{
  const plain=await browser.newContext({javaScriptEnabled:false}),p=await plain.newPage();
  try{await p.goto(base+'/#quote-form');await p.locator('#quote-form>summary').click();assert.equal(await p.locator('#cf').getAttribute('action'),'https://formsubmit.co/info@futurecreativegroup.co.za');assert.equal(await p.locator('#requestType option:not(:first-child):not([disabled])').count(),0);assert(await p.locator('#cf noscript').isVisible());assert((await p.locator('#cf noscript').innerText()).includes('sales@futurecreativegroup.co.za'));}finally{await plain.close();}
 });
 await check('Homepage project reveal works when scrolled into view with motion enabled',async()=>{
  const motion=await browser.newContext({reducedMotion:'no-preference'}),p=await motion.newPage();
  try{await p.goto(base+'/');assert.equal(await p.locator('#projects .pf-card').count(),4);await p.locator('#projects').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('#projects .pf-entered'));}finally{await motion.close();}
 });
 await check('Quotation missing pricing preserves one mounted form and a retryable transfer',async()=>{
  const config=JSON.parse(await readFile(new URL('../chatbot/estimator-pricing.json',import.meta.url),'utf8'));
  const transfer={expires:Date.now()+1800000,data:{version:2,services:['website'],name:'Synthetic QA',email:'qa@example.test',source:'Price Estimator',answers:{},estimator:{version:1,kind:'website',configuration:defaults(config,'website')}}};
  await page.goto(base+'/');await page.evaluate(t=>sessionStorage.setItem('fcg-quotation-transfer-v2',JSON.stringify(t)),transfer);
  let unavailable=true;await page.route('**/chatbot/estimator-pricing.json',r=>unavailable?r.fulfill({status:503,body:'Unavailable'}):r.continue());
  await page.goto(base+'/#quote-form');await page.waitForTimeout(1200);
  const quotationModule=(await readFile(new URL('../assets/enquiry.js',import.meta.url),'utf8')).match(/import\('([^']*quotation-form\.mjs[^']*)'\)/)[1];
  await page.evaluate(async moduleUrl=>{try{await(await import(moduleUrl)).initQuotation();}catch{}},quotationModule);
  assert.equal(await page.locator('.q-intro').count(),1);
  const retry=page.getByRole('button',{name:'Retry estimate transfer',exact:true});assert.equal(await retry.count(),1);
  unavailable=false;await retry.click();await page.waitForFunction(()=>document.getElementById('quote-from_email').value==='qa@example.test');
  assert.equal(await page.locator('.q-intro').count(),1);assert(await page.locator('.q-estimate').isVisible());
 });
 await context.close();
}finally{await browser.close();await writeFile(path.join(out,'reliability.json'),JSON.stringify(rows,null,2));}
console.log(JSON.stringify(rows,null,2));
if(!baseline)assert(rows.every(r=>r.status==='PASS'),'Audit reliability regression failed');
