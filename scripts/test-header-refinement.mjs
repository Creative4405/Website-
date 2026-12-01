import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const AxeBuilder=require(process.env.AXE_MODULE||'@axe-core/playwright').default;
const base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765';
const out=process.env.HEADER_QA_DIR;
assert(out,'Set HEADER_QA_DIR outside the document root');
await mkdir(out,{recursive:true});
const config=JSON.parse(await readFile(new URL('../src/site-navigation.json',import.meta.url),'utf8'));
const browser=await chromium.launch({channel:'msedge',headless:true});
const report={layouts:[],checks:[],accessibility:[],errors:[]};
const widths=[320,375,390,768,1024,1280,1440,1920];
const rect=locator=>locator.evaluate(el=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}});
try{
 for(const theme of ['dark','light'])for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,reducedMotion:'reduce'});
  const page=await context.newPage();
  page.on('pageerror',error=>report.errors.push(`${width}/${theme}: ${error.message}`));
  const response=await page.goto(base+'/',{waitUntil:'networkidle'});
  assert.equal(response.status(),200);
  await page.evaluate(()=>document.fonts.ready);
  const state=await page.evaluate(()=>{
   const nav=document.querySelector('#nav'),inner=nav.querySelector('.fcg-header-inner');
   const visible=[nav.querySelector('.nav-logo'),nav.querySelector('.nav-links'),nav.querySelector('.nav-right'),nav.querySelector('#hbg')].filter(el=>el.checkVisibility());
   return {overflow:document.documentElement.scrollWidth>innerWidth+1,navHeight:nav.getBoundingClientRect().height,inner:inner.getBoundingClientRect().toJSON(),parts:visible.map(el=>el.getBoundingClientRect().toJSON()),logo:[...nav.querySelectorAll('.nav-logo img')].find(el=>el.checkVisibility())?.getAttribute('src')};
  });
  assert(!state.overflow,`Horizontal overflow ${width}/${theme}`);
  assert.equal(state.navHeight,width>=1280?86:76);
  assert(Math.abs(state.inner.x+state.inner.width/2-width/2)<1,`Header centring ${width}`);
  for(let i=1;i<state.parts.length;i++)assert(state.parts[i-1].right<=state.parts[i].left+1,`Header overlap ${width}/${theme}`);
  assert.equal(state.logo,theme==='light'?'/assets/fcg-logo-trimmed.webp':'/assets/fcg-logo-light.svg');
  for(const selector of ['#theme-toggle','#hbg'])if(width<1280||selector==='#theme-toggle'){
   const box=await rect(page.locator(selector));assert(box.width>=44&&box.height>=44,`Touch target ${selector} ${width}`);
  }
  if(width>=1280){
   for(const key of ['services','tools','about']){
    const toggle=page.locator(`[aria-controls="nav-${key}"]`);
    await toggle.focus();await page.keyboard.press('Enter');
    const panel=page.locator(`#nav-${key}`);assert(await panel.isVisible(),`Open ${key}`);
    const box=await rect(panel);assert(box.x>=0&&box.right<=width,`Clipped ${key} ${width}`);
    assert.deepEqual(await panel.locator('.fcg-nav-panel-links a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),config[key].map(item=>item.href));
    if(key==='services')assert(await panel.locator('.fcg-nav-feature[href="/services/website-development/"]').isVisible());
    await page.keyboard.press('Escape');assert(await panel.isHidden());assert(await toggle.evaluate(el=>el===document.activeElement));
   }
  }else{
   await page.locator('#hbg').click();assert(await page.locator('#drawer').isVisible());
   for(const key of ['services','tools','about']){
    const toggle=page.locator(`[aria-controls="drawer-${key}"]`);await toggle.click();
    assert(await page.locator(`#drawer-${key}`).isVisible());
    assert.deepEqual(await page.locator(`#drawer-${key} a`).evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),config[key].map(item=>item.href));
    await toggle.click();
   }
   assert(await page.locator('#drawer .d-cta[href="/#quote-form"]').isVisible());
   await page.keyboard.press('Escape');assert(await page.locator('#drawer').isHidden());
  }
  if(theme==='dark'&&(width===390||width===1440)){
   const a=await new AxeBuilder({page}).include('#nav').include('#drawer').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
   assert.deepEqual(a.violations.map(v=>v.id),[]);report.accessibility.push({width,violations:0});
  }
  report.layouts.push({width,theme,status:'PASS'});await context.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'dark',reducedMotion:'no-preference'});
 page.on('pageerror',error=>report.errors.push(error.message));
 await page.goto(base+'/',{waitUntil:'networkidle'});
 assert(await page.locator('html').evaluate(el=>el.classList.contains('fcg-nav-motion')),'Motion bundle did not initialise');
 await page.locator('[aria-controls="nav-services"]').click();
 assert(await page.locator('#nav-services').isVisible());
 assert(await page.locator('#nav-services').evaluate(el=>el.getAnimations().length>0),'Menu entrance did not animate');
 await page.keyboard.press('Escape');await page.waitForTimeout(190);assert(await page.locator('#nav-services').isHidden());
 await page.locator('#theme-toggle').click();assert(await page.locator('html').evaluate(el=>el.classList.contains('light')));
 assert.equal(await page.locator('#theme-toggle').getAttribute('aria-label'),'Switch to dark theme');
 const before=await rect(page.locator('#nav'));
 const bodyHeight=await page.evaluate(()=>document.body.scrollHeight);
 const innerBefore=await rect(page.locator('.fcg-header-inner'));
 await page.evaluate(()=>scrollTo(0,900));await page.waitForTimeout(450);
 assert.deepEqual(await rect(page.locator('#nav')),before,'Outer header geometry shifted');
 assert.equal(await page.evaluate(()=>document.body.scrollHeight),bodyHeight,'Page height shifted');
 assert((await rect(page.locator('.fcg-header-inner'))).height<innerBefore.height,'Sticky pill did not reduce');
 assert.notEqual(await page.locator('.fcg-header-inner').evaluate(el=>getComputedStyle(el).backdropFilter),'none');
 await page.locator('#nav .btn-fill').click();await page.waitForURL(base+'/#quote-form');
 assert(await page.locator('#quote-form').evaluate(el=>el.open));await page.close();
 report.checks.push('Sixteen theme/width layouts, exact category destinations, keyboard disclosure/Escape, focus restoration and no clipping or overflow');
 report.checks.push('Motion entrance, theme state/label, fixed outer sticky geometry, working quotation anchor');
 assert.deepEqual(report.errors,[]);
 console.log(`PASS: ${report.layouts.length} layouts, ${report.accessibility.length} accessibility scans, ${report.checks.length} interaction groups.`);
}finally{await browser.close();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));}
