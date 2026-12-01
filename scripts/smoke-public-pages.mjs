import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),out=process.env.PERFORMANCE_QA_DIR;if(!out)throw Error('Set PERFORMANCE_QA_DIR');await mkdir(out,{recursive:true});
const pages=JSON.parse(await readFile(new URL('../src/seo-pages.json',import.meta.url),'utf8')),base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765',report={layouts:[],pageErrors:[],consoleErrors:[],thirdPartyWarnings:[],failedLocalRequests:[]},browser=await chromium.launch({headless:true,channel:'msedge'});
try{
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();
 page.on('pageerror',e=>report.pageErrors.push({url:page.url(),message:e.message}));
 page.on('console',m=>{if(m.type()!=='error')return;const error={url:page.url(),message:m.text(),source:m.location().url};
   // Preserve the existing tracker. Its localhost HTTP 400 is recorded as an
   // external integration warning; every other console error remains a failure.
   (/^https:\/\/aplo-evnt\.com\//.test(error.source)&&error.message.includes('status of 400')?report.thirdPartyWarnings:report.consoleErrors).push(error);
 });
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)report.failedLocalRequests.push({url:r.url(),status:r.status()});});
 for(const width of [320,1440]){
  await page.setViewportSize({width,height:900});
  for(const route of Object.keys(pages)){
   assert.equal((await page.goto(base+route,{waitUntil:'networkidle'})).status(),200);
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,brokenLoadedImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}));
   assert(!state.overflow,route+' overflows at '+width);assert.deepEqual(state.brokenLoadedImages,[]);report.layouts.push({route,width,...state});
  }
 }
 assert.deepEqual(report.pageErrors,[]);assert.deepEqual(report.failedLocalRequests,[]);assert.deepEqual(report.consoleErrors,[]);
 console.log(`PASS: ${report.layouts.length} public page/width checks, no application console/page errors, failed local responses, loaded broken images or horizontal overflow. Recorded external Apollo localhost warnings: ${report.thirdPartyWarnings.length}.`);
}finally{await browser.close();await writeFile(path.join(out,'public-smoke.json'),JSON.stringify(report,null,2));}
