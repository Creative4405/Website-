// Public controls inventory and shared navigation regression. No enquiry submission.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.AUDIT_QA_DIR;assert(out,'Set AUDIT_QA_DIR outside the public root');await mkdir(out,{recursive:true});
const base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765',pages=JSON.parse(await readFile(new URL('../src/seo-pages.json',import.meta.url),'utf8'));
const report={pages:[],controls:[],errors:[]},browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),page=await context.newPage();
 await context.route('**/*',r=>r.request().method()==='POST'?r.abort():r.continue());
 for(const route of Object.keys(pages)){
  try{
   assert.equal((await page.goto(base+route,{waitUntil:'networkidle'})).status(),200);
   const actions=[];
   if(await page.locator('#hbg').count()){
    await page.locator('#hbg').click();assert.equal(await page.locator('#hbg').getAttribute('aria-expanded'),'true');
    assert(await page.locator('#drawer').isVisible());await page.keyboard.press('Escape');assert.equal(await page.locator('#hbg').getAttribute('aria-expanded'),'false');actions.push('Mobile menu opens and Escape closes');
   }
   if(await page.locator('#theme-toggle').count()){
    const before=await page.evaluate(()=>document.documentElement.classList.contains('light'));await page.locator('#theme-toggle').click();assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('light')),!before);await page.locator('#theme-toggle').click();actions.push('Theme changes and restores');
   }
   if(await page.locator('.fcg-contact-main').count()){
    await page.locator('.fcg-contact-main').click();assert.equal(await page.locator('.fcg-contact-main').getAttribute('aria-expanded'),'true');
    const targets=await page.locator('.fcg-contact-menu a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));assert(targets.some(x=>x.startsWith('mailto:'))&&targets.some(x=>x.startsWith('tel:'))&&targets.some(x=>x.startsWith('https://wa.me/')));await page.keyboard.press('Escape');assert.equal(await page.locator('.fcg-contact-main').getAttribute('aria-expanded'),'false');actions.push('Contact menu opens, destinations valid, Escape closes');
   }
   const displayedRoute=new URL(page.url()).pathname;
   const controls=await page.locator('a,button,summary,input[type="submit"],input[type="button"]').evaluateAll(nodes=>nodes.map((n,i)=>({index:i,tag:n.tagName,id:n.id,label:(n.getAttribute('aria-label')||n.textContent||n.value||'').replace(/\s+/g,' ').trim(),href:n.getAttribute('href'),disabled:n.disabled===true,visible:!!(n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden')})));
   for(const c of controls){
    c.route=route;c.status='NOT TESTED';c.evidence='Instance not exercised; see feature-specific test reports for action families.';
    if(['hbg','theme-toggle'].includes(c.id)||c.label==='Contact us'){c.status='PASS';c.evidence='Clicked on this page; state and closing/restoration asserted.';}
    if(c.href){const u=new URL(c.href,base+displayedRoute);if([new URL(base).hostname,'futurecreativegroup.co.za','www.futurecreativegroup.co.za'].includes(u.hostname)){if(/^\/(portal|fcgportal|auth)(\/|$)/.test(u.pathname)){c.status='BLOCKED';c.evidence='Protected destination retained; authenticated portal excluded by brief.';}else{c.destination=u.pathname+u.hash;c.status='PASS';c.evidence='Local destination HTTP/fragment checked in local-link-results.json.';}}else{c.status='BLOCKED';c.evidence='External/OS destination; provider status in external-link-status.json where checked. No message, call, login or purchase made.';}}
    report.controls.push(c);
   }
   report.pages.push({route,displayedRoute,status:'PASS',actions});
  }catch(e){report.pages.push({route,status:'FAIL',error:e.message});report.errors.push({route,error:e.message});}
 }
 // Validate every unique internal public anchor target. Never enter protected apps.
 const destinations=[...new Set(report.controls.filter(c=>c.destination).map(c=>c.destination))],links=[];
 for(const destination of destinations){try{const u=new URL(destination,base),response=await fetch(u);assert(response.ok,'HTTP '+response.status);if(u.hash&&/text\/html/.test(response.headers.get('content-type')||'')){const text=await response.text(),id=decodeURIComponent(u.hash.slice(1));assert(text.includes('id="'+id+'"')||text.includes("id='"+id+"'"),'Missing fragment '+id);}links.push({destination,status:'PASS'});}catch(e){links.push({destination,status:'FAIL',error:e.message});}}
 for(const c of report.controls)if(c.destination){const result=links.find(x=>x.destination===c.destination);c.status=result.status;c.evidence=result.status==='PASS'?'Destination returned HTTP success; fragment exists where present.':'Destination check: '+result.error;}
 await writeFile(path.join(out,'local-link-results.json'),JSON.stringify(links,null,2));
 assert(links.every(x=>x.status==='PASS'),'Broken local links');assert.equal(report.errors.length,0,'Public navigation failed');
}finally{await browser.close();await writeFile(path.join(out,'public-actions.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify({pages:report.pages.length,controls:report.controls.length,statuses:report.controls.reduce((a,c)=>(a[c.status]=(a[c.status]||0)+1,a),{}),errors:report.errors}));
