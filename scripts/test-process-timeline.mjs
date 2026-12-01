import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {processSteps} from './process-timeline.mjs';

const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),AxeBuilder=require(process.env.AXE_MODULE||'@axe-core/playwright').default;
const out=process.env.TIMELINE_QA_DIR;assert(out,'Set TIMELINE_QA_DIR outside the public document root');await mkdir(out,{recursive:true});
const base=process.env.TIMELINE_BASE_URL||'http://127.0.0.1:8765';
const before=process.env.TIMELINE_BEFORE_DIR?JSON.parse(await readFile(process.env.TIMELINE_BEFORE_DIR+'/layouts.json','utf8')):[];
const browser=await chromium.launch({channel:'msedge',headless:true}),report={layouts:[],tabletOrientations:[],accessibility:[],outsideComparisons:[],checks:[],errors:[]};
const hideFixed='#nav,#nav *,#drawer,.hp-skip,.fcg-contact-wrap,.fcg-contact-wrap *,[id^="fcg-assistant"]{visibility:hidden!important}';

async function ready(page,width,theme,height=1000){
 await page.setViewportSize({width,height});await page.goto(base+'/',{waitUntil:'networkidle'});
 await page.evaluate(theme=>{document.documentElement.classList.toggle('light',theme==='light');localStorage.setItem('fcg-theme',theme);},theme);
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(image=>{image.loading='eager';return image.decode().catch(()=>{});}));});
 await page.addStyleTag({content:'.hp2>section{content-visibility:visible!important}'});
}
async function measure(page){return page.locator('#process').evaluate(section=>{
 const rect=element=>{const r=element.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
 const stages=[...section.querySelectorAll('.hp-timeline-step')].map(element=>{
  const box=rect(element),marker=rect(element.querySelector('.hp-timeline-marker')),entry=rect(element.querySelector('.hp-timeline-entry')),line=getComputedStyle(element,'::after');
  return {number:element.dataset.step,title:element.querySelector('.hp-timeline-title').textContent,description:element.querySelector('p').textContent,box,marker,entry,line:{content:line.content,x:box.x+parseFloat(line.left),y:box.y+parseFloat(line.top),width:parseFloat(line.width),height:parseFloat(line.height)}};
 });
 const escaped=[];
 for(const element of section.querySelectorAll('h2,h3,p,a')){
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);let node;
  while(node=walker.nextNode()){
   if(!node.textContent.trim()||node.parentElement.closest('.hp-sr-only'))continue;
   const range=document.createRange();range.selectNodeContents(node);
   for(const r of range.getClientRects())if(r.width&&(r.left<-.5||r.right>innerWidth+.5))escaped.push(node.textContent.trim());
  }
 }
 const actions=[...section.querySelectorAll('.hp-timeline-footer a')].map(rect),overlap=(a,b)=>Math.min(a.right,b.right)>Math.max(a.x,b.x)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.y,b.y)+1;
 return {stages,escaped,overflow:document.documentElement.scrollWidth>innerWidth+1,actionOverlap:actions.length===2&&overlap(...actions),actions,height:rect(section).height};
});}
function valid(state,width){
 assert.equal(state.stages.length,3);assert.deepEqual(state.stages.map(({number,title,description})=>({number,title,description})),processSteps);
 assert(!state.overflow);assert.deepEqual(state.escaped,[]);assert(!state.actionOverlap);assert(state.actions.every(a=>a.height>=44));
 const horizontal=width>=900,near=(a,b)=>assert(Math.abs(a-b)<1.5,`Connector alignment ${a} / ${b}`);
 for(let i=0;i<2;i++){
  const current=state.stages[i],next=state.stages[i+1],line=current.line;
  assert.notEqual(line.content,'none');
  if(horizontal){near(current.marker.y,next.marker.y);near(line.x,current.marker.x+current.marker.width/2);near(line.x+line.width,next.marker.x+next.marker.width/2);near(line.y+line.height/2,current.marker.y+current.marker.height/2);assert(line.width>100&&line.height<=2);}
  else{near(current.marker.x,next.marker.x);near(line.x+line.width/2,current.marker.x+current.marker.width/2);near(line.y,current.marker.y+current.marker.height/2);near(line.y+line.height,next.marker.y+next.marker.height/2);assert(line.height>40&&line.width<=2);}
  assert(current.entry.x>=current.box.x&&current.entry.right<=current.box.right+1);
 }
 assert.equal(state.stages[2].line.content,'none');
 if(horizontal)assert(state.height<750,'Desktop timeline remains compact');
 else if(width<=430)assert(state.height<1100,'Phone timeline remains compact');
}

try{
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();
 page.on('pageerror',error=>report.errors.push(error.message));page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400)report.errors.push(response.status()+' '+response.url());});
 for(const width of [320,375,390,430,768,1024,1280,1366,1440,1920])for(const theme of ['dark','light']){
  await ready(page,width,theme);
  const reference=before.find(item=>item.width===width&&item.theme===theme);
  if(reference){
   const outside=await page.evaluate(()=>[...document.querySelectorAll('#nav,#nav *,main>section:not(#process),main>section:not(#process) *,footer,footer *')].filter(element=>element.checkVisibility()&&!element.matches('script,style')).map(element=>{const style=getComputedStyle(element),rect=element.getBoundingClientRect();return {tag:element.tagName,cls:element.getAttribute('class'),id:element.id,rect:[rect.x,rect.width,rect.height].map(value=>Math.round(value*100)/100),css:Object.fromEntries(['display','fontFamily','fontSize','fontWeight','lineHeight','color','backgroundColor','padding','gap','gridTemplateColumns','borderRadius'].map(key=>[key,style[key]]))};}));
   assert.deepEqual(outside,reference.outside,'Unchanged sections/header/footer retain exact geometry and styles');report.outsideComparisons.push({width,theme,elements:outside.length,status:'PASS'});
  }
  const state=await measure(page);valid(state,width);
  if(reference)assert.deepEqual(state.stages.map(({number,title,description})=>({number,title,description})),reference.inventory);
  assert.equal(await page.locator('#process>div>ol[role="list"]>li').count(),3);
  assert.equal(await page.locator('#process li :is(a,button,input,summary,[tabindex])').count(),0,'Non-actionable stages must not add keyboard stops');
  assert.equal(await page.locator('#process .hp-timeline-icon[aria-hidden="true"] svg[aria-hidden="true"][focusable="false"]').count(),3);
  assert.equal(await page.locator('#process h2#process-heading').count(),1);assert.equal(await page.locator('main h1').count(),1);
  assert.deepEqual(await page.locator('#process a').evaluateAll(links=>links.map(link=>link.getAttribute('href'))),['/about/#process','#quote-form','/book-consultation/']);
  await page.locator('#process').screenshot({path:`${out}/process-${width}-${theme}.png`,style:hideFixed});
  if([390,768,1440].includes(width)){const scan=await new AxeBuilder({page}).include('#process').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();report.accessibility.push({width,theme,violations:scan.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});assert.deepEqual(scan.violations,[]);}
  report.layouts.push({width,theme,...state});
 }
 for(const [width,height,name]of [[768,1024,'portrait'],[1024,768,'landscape']])for(const theme of ['dark','light']){
  await ready(page,width,theme,height);const state=await measure(page);valid(state,width);await page.locator('#process').screenshot({path:`${out}/tablet-${name}-${theme}.png`,style:hideFixed});report.tabletOrientations.push({width,height,name,theme,status:'PASS'});
 }
 await ready(page,1440,'dark');const primary=page.locator('#process .hp-button').first(),secondary=page.locator('#process .hp-button').last();
 await primary.focus();assert(await primary.evaluate(element=>element===document.activeElement&&parseFloat(getComputedStyle(element).outlineWidth)>=3));
 await page.locator('#process').screenshot({path:out+'/keyboard-focus.png',style:hideFixed});await page.keyboard.press('Tab');assert(await secondary.evaluate(element=>element===document.activeElement));await page.keyboard.press('Shift+Tab');await page.keyboard.press('Shift+Tab');assert(await page.locator('#process .hp-learn').evaluate(element=>element===document.activeElement));
 await primary.focus();await page.keyboard.press('Enter');await page.locator('.q-progress').waitFor();assert(await page.locator('#quote-form').evaluate(element=>element.open));assert.equal(await page.locator('#requestType').inputValue(),'Quotation / New Service');assert.equal(await page.locator('#cf').getAttribute('action'),'/chatbot/api.php');
 await page.locator('#messageField').fill('Synthetic timeline regression draft');await page.locator('#quote-form summary').click();await primary.click();assert.equal(await page.locator('#messageField').inputValue(),'Synthetic timeline regression draft');
 await ready(page,390,'light');await page.locator('#process a[href="/book-consultation/"]').focus();await page.keyboard.press('Enter');await page.waitForURL(base+'/book-consultation/');assert(await page.locator('main form').count()>0);
 await ready(page,1440,'dark');await page.locator('#process .hp-learn').click();await page.waitForURL(base+'/about/#process');assert(await page.locator('#process').isVisible());
 await ready(page,640,'light');await page.addStyleTag({content:'#process h3{font-size:42px}#process .hp-timeline-entry p{font-size:28px}#process .hp-timeline-intro p{font-size:28px}#process .hp-button{font-size:26px}'});const zoom=await measure(page);assert(!zoom.overflow);assert.deepEqual(zoom.escaped,[]);assert(!zoom.actionOverlap);await page.locator('#process').screenshot({path:out+'/enlarged-text.png',style:hideFixed});
 await ready(page,390,'dark');await page.locator('.hp-timeline-step').first().hover();assert.equal(await page.locator('.hp-timeline-marker').first().evaluate(element=>getComputedStyle(element).transitionDuration),'0s');await page.locator('#process').screenshot({path:out+'/reduced-motion.png',style:hideFixed});await context.close();

 const hover=await browser.newContext({reducedMotion:'no-preference'}),hp=await hover.newPage();await ready(hp,1440,'dark');await hp.locator('#process .hp-timeline-step').first().scrollIntoViewIfNeeded();await hp.mouse.move(0,0);await hp.waitForTimeout(1000);const resting=await measure(hp),marker=hp.locator('.hp-timeline-marker').first(),rest=await marker.evaluate(element=>getComputedStyle(element).backgroundColor);
 await hp.locator('.hp-timeline-step').first().hover();await hp.waitForTimeout(220);assert.notEqual(await marker.evaluate(element=>getComputedStyle(element).backgroundColor),rest);assert.deepEqual((await measure(hp)).stages.map(s=>[s.marker,s.entry]),resting.stages.map(s=>[s.marker,s.entry]),'Hover does not shift content');await hp.locator('#process').screenshot({path:out+'/hover.png',style:hideFixed});await hover.close();
 const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),tp=await touch.newPage();await tp.goto(base+'/');await tp.locator('#process .hp-button').first().tap();await tp.locator('.q-progress').waitFor();assert.equal(await tp.locator('#requestType').inputValue(),'Quotation / New Service');await tp.goto(base+'/');await tp.locator('#process .hp-button').last().tap();await tp.waitForURL(base+'/book-consultation/');await touch.close();
 const nojs=await browser.newContext({viewport:{width:320,height:844},javaScriptEnabled:false}),np=await nojs.newPage();await np.goto(base+'/');assert.equal(await np.locator('.hp-timeline-entry p:visible').count(),3);await np.locator('#process .hp-button').first().click();await np.locator('#quote-form summary').click();assert(await np.locator('#cf').isVisible());assert(await np.locator('#quote-form noscript').count()>0,'Existing honest no-JS routing fallback is retained');await np.goto(base+'/');await np.locator('#process').screenshot({path:out+'/no-javascript.png',style:hideFixed});await np.locator('#process .hp-button').last().click();await np.waitForURL(base+'/book-consultation/');await nojs.close();
 for(const url of ['/book-consultation/','/about/'])assert.equal((await fetch(base+url)).status,200);
 assert.deepEqual(report.errors,[]);report.checks.push('Three approved stages unchanged, semantic ordered list, screen-reader stage labels, no decorative keyboard stops; core content always visible','20 width/theme cases, four tablet orientation cases, continuous precisely aligned connectors, no overflow/clipping or overlapping CTAs','Six scoped axe scans, visible keyboard focus/order, working existing quotation/booking/about routes, draft preserved, touch-emulated activation, no-JS native links/form access','640 CSSpx reflow equivalent to 200% desktop zoom plus enlarged text stress; reduced motion and restrained 180ms hover without layout shift. Emulation is not physical-device or Safari testing');report.status='PASS';console.log(JSON.stringify({status:'PASS',layouts:report.layouts.length,tabletOrientations:report.tabletOrientations.length,accessibility:report.accessibility.length,outsideComparisons:report.outsideComparisons.length}));
}finally{await browser.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2));}
