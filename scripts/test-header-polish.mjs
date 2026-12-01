import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.HEADER_POLISH_QA_DIR,base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765';
assert(out,'Set HEADER_POLISH_QA_DIR outside the document root');await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true}),page=await browser.newPage({reducedMotion:'reduce'}),report={states:[],sticky:[],checks:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
const style=el=>el.evaluate(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return{background:c.backgroundColor,color:c.color,border:c.borderTopColor,outline:c.outlineStyle,outlineWidth:parseFloat(c.outlineWidth),x:r.x,y:r.y,width:r.width,height:r.height}});
async function go(width,theme,route='/'){await page.setViewportSize({width,height:900});await page.goto(base+route,{waitUntil:'networkidle'});await page.evaluate(t=>{document.documentElement.classList.toggle('light',t==='light');localStorage.setItem('fcg-theme',t)},theme);await page.evaluate(()=>document.fonts.ready);await page.mouse.move(0,0);}
async function feedback(el,label){await el.evaluate(e=>e.blur());await page.mouse.move(0,0);const rest=await style(el);await el.hover();const hover=await style(el);await page.mouse.move(0,0);await page.keyboard.press('Tab');await el.focus();const focus=await style(el);assert.notEqual(focus.background,rest.background,label+' must show a keyboard surface');for(const k of ['background','color','border'])assert.equal(focus[k],hover[k],label+' pointer/keyboard '+k);assert(focus.outline!=='none'&&focus.outlineWidth>=3,label+' visible focus');for(const k of ['x','y','width','height'])assert.equal(focus[k],rest[k],label+' must not move');return{label,rest,hover,focus,status:'PASS'};}
try{
 for(const theme of ['dark','light']){
  await go(1366,theme);assert.equal(await page.locator('#nav').evaluate(e=>getComputedStyle(e).backgroundColor),theme==='dark'?'rgb(12, 27, 41)':'rgb(247, 249, 252)','Opaque theme surface must override legacy transparency');
  for(const [label,selector] of [['theme toggle','#theme-toggle'],['quotation CTA','#nav .btn-fill']])report.states.push({theme,...await feedback(page.locator(selector),label)});
  for(const key of ['services','tools','about']){
   await page.locator(`[aria-controls="nav-${key}"]`).focus();await page.keyboard.press('ArrowDown');const item=page.locator('#nav-'+key+' a').first();
   // Remove keyboard focus before comparing against the neutral state.
   await page.locator(`[aria-controls="nav-${key}"]`).focus();report.states.push({theme,...await feedback(item,key+' menu item')});
   assert.equal(await item.evaluate(e=>getComputedStyle(e,'::after').content),'none');await page.screenshot({path:path.join(out,`${key}-focus-1366-${theme}.png`)});await page.keyboard.press('Escape');assert(await page.locator(`[aria-controls="nav-${key}"]`).evaluate(e=>e===document.activeElement));
  }
  const active=page.locator('#nav .nav-links>li>a[aria-current="page"]');assert.equal(await active.evaluate(e=>getComputedStyle(e,'::after').height),'2px');assert.equal(await active.evaluate(e=>getComputedStyle(e,'::after').borderRadius),'2px');
  await go(390,theme);await page.locator('#hbg').click();assert.equal(await page.locator('#drawer').evaluate(e=>getComputedStyle(e).backgroundColor),theme==='dark'?'rgb(12, 27, 41)':'rgb(247, 249, 252)','Drawer must remain opaque without backdrop blur');await page.locator('[aria-controls="drawer-tools"]').click();const item=page.locator('#drawer-tools a').first();report.states.push({theme,...await feedback(item,'mobile tool link')});await page.screenshot({path:path.join(out,`mobile-focus-390-${theme}.png`)});await page.keyboard.press('Escape');await page.keyboard.press('Escape');assert(await page.locator('#hbg').evaluate(e=>e===document.activeElement));
 }
 for(const route of ['/','/services/security/','/projects/','/client-reviews/','/phone-catalogue/','/packages/website-design.html'])for(const width of [390,1366]){
  await go(width,'dark',route);const nav=page.locator('#nav'),top=await nav.boundingBox();assert.equal(await nav.evaluate(e=>getComputedStyle(e).position),'fixed');assert.equal(await nav.evaluate(e=>getComputedStyle(e).backdropFilter),'none');
  await page.evaluate(()=>scrollTo({top:1000,behavior:'instant'}));await page.waitForFunction(()=>document.querySelector('#nav').classList.contains('shrunken'));assert.deepEqual(await nav.boundingBox(),top,route+' stable sticky geometry');
  if(width>=1280){await page.locator('[aria-controls="nav-services"]').focus();await page.keyboard.press('ArrowDown');const p=await page.locator('#nav-services').boundingBox();assert(p.y>=top.height&&p.x>=0&&p.x+p.width<=width);await page.keyboard.press('Escape')}
  else{await page.locator('#hbg').click();assert.equal(await page.locator('#drawer').evaluate(e=>getComputedStyle(e).backdropFilter),'none');const b=await page.locator('#drawer').boundingBox();assert.equal(b.y,top.height);await page.keyboard.press('Escape')}
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForFunction(()=>!document.querySelector('#nav').classList.contains('shrunken'));assert.deepEqual(await nav.boundingBox(),top);report.sticky.push({route,width,status:'PASS'});
 }
 report.checks.push('Keyboard and pointer surfaces match for CTA, theme and all three menu groups in both themes; focus stays visible and controls never shift. Mobile focus is no longer suppressed by legacy important backgrounds.');
 report.checks.push('The existing 2px active underline and keyboard Escape/focus restoration remain intact. Six public page families retain fixed header geometry at desktop/mobile widths, including scrolled dropdown/drawer placement.');
 assert.deepEqual(report.errors,[]);console.log(JSON.stringify({status:'PASS',states:report.states.length,stickyCases:report.sticky.length}));
}finally{await browser.close();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2))}
