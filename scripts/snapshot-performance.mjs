import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const out=process.env.PERFORMANCE_SNAPSHOTS;if(!out)throw Error('Set PERFORMANCE_SNAPSHOTS outside the public root.');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'msedge'}),base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765',rows=[];
try{
 for(const width of [390,1440])for(const theme of ['dark','light']){
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
  await context.addInitScript(t=>localStorage.setItem('fcg-theme',t),theme);
  const page=await context.newPage();
  for(const [name,route]of Object.entries({home:'/',service:'/services/it-support/',packages:'/packages.html',projects:'/projects/',project:'/projects/fcg-cloud/',contact:'/contact/',booking:'/book-consultation/',catalogue:'/phone-catalogue/'})){
   await page.goto(base+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   // Visit all sections before recording geometry; preserve real lazy image behaviour in Lighthouse.
   await page.evaluate(async()=>{for(const img of document.images){img.loading='eager';await img.decode().catch(()=>{});}});
   await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>requestAnimationFrame(r));}scrollTo(0,0);});
   await page.waitForTimeout(150);
   // A full-page screenshot does not scroll the viewport and would otherwise
   // include intentionally unpainted offscreen sections. This is visual QA only.
   await page.addStyleTag({content:'.hp-home main>section{content-visibility:visible!important}'});
   rows.push({name,route,width,theme,...await page.evaluate(()=>({height:document.body.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth,landmarks:[...document.querySelectorAll('main>section,main>header,main>div,footer')].map(e=>({id:e.id,cls:e.className,y:e.getBoundingClientRect().y,height:e.getBoundingClientRect().height})),headings:[...document.querySelectorAll('h1,h2,h3')].filter(e=>!e.closest('#quote-form')).map(e=>{const s=getComputedStyle(e);return{text:e.textContent,font:s.fontFamily,weight:s.fontWeight,size:s.fontSize,color:s.color};})}))});
   await page.screenshot({path:path.join(out,`${name}-${width}-${theme}.png`),fullPage:true});
  }
  await context.close();
 }
 await writeFile(path.join(out,'geometry.json'),JSON.stringify(rows,null,2));console.log(`Captured ${rows.length} page/width/theme snapshots.`);
}finally{await browser.close();}
