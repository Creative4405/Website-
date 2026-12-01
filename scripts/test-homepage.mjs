import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.HOMEPAGE_QA_DIR;assert(out,'Set HOMEPAGE_QA_DIR');await mkdir(out,{recursive:true});
const base=process.env.PORTFOLIO_BASE_URL||'http://127.0.0.1:8765';
const routes=['/',...JSON.parse(await readFile(new URL('../src/homepage-generated-routes.json',import.meta.url),'utf8'))];
const report={layouts:[],errors:[],interactions:[],accessibility:[]};
const browser=await chromium.launch({headless:true,...(process.env.PORTFOLIO_BROWSER_CHANNEL?{channel:process.env.PORTFOLIO_BROWSER_CHANNEL}:{})});
const context=await browser.newContext({reducedMotion:'reduce',colorScheme:'dark'});
const page=await context.newPage();
page.on('pageerror',error=>report.errors.push(error.message));
page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)report.errors.push(r.status()+' '+r.url());});
try{
 for(const width of (process.env.HOMEPAGE_INTERACTIONS_ONLY?[]:[320,390,768,1440,1920])){
  await page.setViewportSize({width,height:900});
  for(const route of routes){
   assert.equal((await page.goto(base+route,{waitUntil:'networkidle'})).status(),200);
   await page.evaluate(()=>document.fonts.ready);
   const layout=await page.evaluate(()=>({height:document.body.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth}));
   assert(!layout.overflow,`${width} ${route} overflows`);report.layouts.push({width,route,...layout});
  }
 }
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/');
 await page.locator('#hbg').click();assert.equal(await page.locator('#hbg').getAttribute('aria-expanded'),'true');
 await page.locator('#drawer .fcg-drawer-toggle[aria-controls="drawer-services"]').click();await page.locator('#drawer a[href="/services/networking/"]').click();await page.waitForURL(base+'/services/networking/');
 await page.goto(base+'/');await page.locator('#hbg').click();await page.keyboard.press('Escape');assert.equal(await page.locator('#hbg').getAttribute('aria-expanded'),'false');
 await page.locator('.hp-hero a[href="#quote-form"]:visible').click();assert(await page.locator('#quote-form').evaluate(e=>e.open));assert.equal(await page.locator('#requestType').inputValue(),'Quotation / New Service');
 for(const [name,email] of [['General Enquiry','info'],['Quotation / New Service','sales'],['Technical Support','support'],['Accounts / Payments','account'],['Administration','admin']]){
  await page.locator('#requestType').selectOption({label:name});assert.equal(await page.locator('#cf').getAttribute('action'),email==='sales'?'/chatbot/api.php':`https://formsubmit.co/${email}@futurecreativegroup.co.za`);
 }
 assert(!(await page.locator('#cf').evaluate(f=>f.checkValidity())));
 report.interactions.push('Mobile service navigation, Escape, quotation expansion, required fields and all five department routes (no submission)');
 await page.goto(base+'/#voip');await page.waitForURL(base+'/services/voip/#voip');
 await page.goto(base+'/#faq');await page.waitForURL(base+'/faq/#faq');
 await page.goto(base+'/#quote-form');assert(await page.locator('#quote-form').evaluate(e=>e.open));
 report.interactions.push('Legacy VoIP/FAQ fragments and direct quotation link');
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/');
 await page.locator('.fcg-nav-toggle[aria-controls="nav-services"]').focus();await page.keyboard.press('ArrowDown');assert(await page.locator('#nav-services').evaluate(e=>e.contains(document.activeElement)));
 await page.keyboard.press('Escape');
 for(const [width,theme] of [[1440,'dark'],[390,'dark'],[1440,'light'],[390,'light']]){
  await page.setViewportSize({width,height:1000});await page.evaluate(t=>localStorage.setItem('fcg-theme',t),theme);await page.goto(base+'/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('img')].map(i=>{i.loading='eager';return i.decode().catch(()=>{});}));});
  // Full-page snapshots/axe need the actual offscreen section backgrounds.
  // Otherwise content-visibility placeholders make axe sample the next section.
  // This is QA-only; test-performance separately verifies real lazy rendering.
  await page.addStyleTag({content:'.hp-home main>section{content-visibility:visible!important}'});
  await page.screenshot({path:path.join(out,`home-${width}-${theme}.png`),fullPage:true});
  await page.screenshot({path:path.join(out,`hero-${width}-${theme}.png`)});
  if(process.env.AXE_MODULE){const {default:AxeBuilder}=require(process.env.AXE_MODULE);const result=await new AxeBuilder({page}).include('main').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();report.accessibility.push({width,theme,violations:result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});}
 }
 await page.locator('#theme-toggle').click();assert(!(await page.locator('html').evaluate(e=>e.classList.contains('light'))));
 report.interactions.push('Desktop Services keyboard dropdown and persistent theme switching');
 const nojs=await browser.newContext({javaScriptEnabled:false});const plain=await nojs.newPage();await plain.goto(base+'/');assert.equal(await plain.locator('main>section').count(),8);await plain.locator('#quote-form summary').click();assert(await plain.locator('#cf').isVisible());await nojs.close();
 assert.deepEqual(report.errors,[],'Browser errors');assert(report.accessibility.every(r=>!r.violations.length),'Accessibility issues: '+JSON.stringify(report.accessibility));
 console.log(`PASS: ${report.layouts.length} layouts, navigation, form routing, legacy fragments, themes and ${report.accessibility.length} accessibility scans.`);
}finally{await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();}
