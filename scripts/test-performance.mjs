import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import {restorePerformanceSources} from './performance-assets.mjs';
const root=path.resolve(import.meta.dirname,'..'),require=createRequire(import.meta.url),{chromium,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.PERFORMANCE_QA_DIR;if(!out)throw Error('Set PERFORMANCE_QA_DIR outside the public root.');await mkdir(out,{recursive:true});
const widget=await readFile(path.join(root,'chatbot/widget.mjs'),'utf8'),knowledgeUrl=widget.match(/const KNOWLEDGE_URL='([^']+)'/)[1],knowledge=JSON.parse(await readFile(path.join(root,knowledgeUrl),'utf8'));
for(const [name,data]of Object.entries(knowledge))assert.deepEqual(data,JSON.parse(await readFile(path.join(root,`chatbot/knowledge/${name}.json`),'utf8')),name+' knowledge must remain complete');
for(const page of Object.values(JSON.parse(await readFile(path.join(root,'src/seo-pages.json'),'utf8')))){
 const html=restorePerformanceSources(await readFile(path.join(root,page.file),'utf8'));
 for(const name of ['site','thankyou'])assert((html.match(new RegExp(`/assets/${name}-fonts\\.css`,'g'))||[]).length<=1,'Duplicate font stylesheet '+page.file);
 if(page.file==='thankyou.html')assert(!html.includes('/assets/site-fonts.css'),'Thank-you must load only its Inter/Outfit families');
}
const browser=await chromium.launch({headless:true,channel:'msedge'}),base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765',report={checks:[],errors:[],visits:[]};
try{
 for(const device of ['Pixel 7','iPhone 13']){
  const context=await browser.newContext({...devices[device],defaultBrowserType:undefined,reducedMotion:'reduce'}),page=await context.newPage(),requests=[];
  page.on('pageerror',e=>report.errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)report.errors.push(r.status()+' '+r.url());});
  await page.goto(base+'/',{waitUntil:'networkidle'});
  assert(!requests.some(u=>/quotation-form\.(?:mjs|css)|quotation\.json|knowledge-.*\.json|widget\.(?:mjs|css)|web-vitals|performance-monitor/.test(u)),'Closed quote/chat must not load their full modules, data, CSS or diagnostic library');
  assert(requests.some(u=>u.includes('/chatbot/launcher.css')));
  for(const id of ['services','projects','process','package-preview','why-choose','contact']){
    const section=page.locator('#'+id);await section.scrollIntoViewIfNeeded();
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert(await section.evaluate(e=>e.checkVisibility({contentVisibilityAuto:true})),id+' must render when scrolled into view');
  }
  const launcher=page.getByRole('button',{name:'Open FCG Virtual Assistant',exact:true});await launcher.click();
  const panel=page.locator('#fcg-assistant .panel');await panel.waitFor({state:'visible'});
  assert.equal(requests.filter(u=>u.includes('/knowledge-')).length,1);assert.equal(requests.filter(u=>u.includes('/quotation.json')).length,1);
  await panel.getByRole('button',{name:'Close assistant',exact:true}).click();await launcher.click();await panel.waitFor({state:'visible'});
  assert.equal(requests.filter(u=>u.includes('/knowledge-')).length,1,'Reopening must reuse loaded knowledge');
  await panel.getByRole('button',{name:'Close assistant',exact:true}).click();
  await page.locator('.hp-hero a[href="#quote-form"]:visible').click();await page.locator('.q-progress').waitFor();
  assert.equal(requests.filter(u=>u.includes('/quotation.json')).length,1,'Chat and form share the same schema module');
  assert.equal(await page.locator('#requestType').inputValue(),'Quotation / New Service');
  await page.locator('#messageField').fill('Performance QA draft preserved while closing the form.');
  await page.locator('#quote-form>summary').click();await page.locator('#quote-form>summary').click();
  assert.equal(await page.locator('#messageField').inputValue(),'Performance QA draft preserved while closing the form.');
  assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));
  report.visits.push({device,engine:'Chromium/Edge emulation; not physical hardware or Safari',knowledgeRequests:1,schemaRequests:1});
  await context.close();
 }
 report.checks.push('No closed-form/chat payload on first load; responsive launcher, first open, reopen caching, one shared schema, preserved editable form draft, Android/iPhone viewport emulation');
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto(base+'/?fcg-perf=1',{waitUntil:'networkidle'});await page.waitForFunction(()=>!!window.fcgPerformance);
 await page.locator('#hbg').click();await page.waitForTimeout(200);await page.keyboard.press('Escape');
 const metrics=await page.evaluate(()=>window.fcgPerformance.snapshot());assert(metrics.FCP);assert(metrics.TTFB);for(const metric of Object.values(metrics))assert.deepEqual(Object.keys(metric).sort(),['rating','value']);report.localVisitMetrics=metrics;
 report.checks.push('Opt-in Web Vitals diagnostic reports numeric values/ratings only, with no collector or persisted visitor/form data');
 await page.goto(base+'/#quote-form',{waitUntil:'networkidle'});await page.locator('.q-progress').waitFor();assert(await page.locator('#quote-form').evaluate(e=>e.open));
 await page.locator('#requestType').selectOption({label:'Technical Support'});assert.equal(await page.locator('#cf').getAttribute('action'),'https://formsubmit.co/support@futurecreativegroup.co.za');
 report.checks.push('Direct quotation URL still loads the form; existing non-sales routing is preserved');
 // A temporary CSS failure must leave the draft editable and allow an explicit retry.
 const retry=await context.newPage();await retry.route('**/assets/quotation-form.css*',route=>route.abort());
 await retry.goto(base+'/#quote-form',{waitUntil:'networkidle'});await retry.locator('.q-load-state[role="alert"]').waitFor();
 await retry.locator('#messageField').fill('Retain this draft after a temporary loading failure.');
 await retry.unroute('**/assets/quotation-form.css*');await retry.locator('#quote-form>summary').click();await retry.locator('#quote-form>summary').click();await retry.locator('.q-progress').waitFor();
 assert.equal(await retry.locator('#messageField').inputValue(),'Retain this draft after a temporary loading failure.');assert.equal(await retry.locator('.q-load-state').count(),0);
 report.checks.push('Temporary lazy-form stylesheet failure is recoverable on reopen and preserves draft fields');
 assert.deepEqual(report.errors,[]);console.log('PASS: '+report.checks.join('; '));
}finally{await browser.close();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));}
