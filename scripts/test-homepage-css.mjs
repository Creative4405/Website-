import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(import.meta.dirname,'..'),html=await readFile(path.join(root,'index.html'),'utf8');
const match=html.match(/<style data-fcg-home-css="([^"]+)">([\s\S]*?)<\/style>/);assert(match,'Homepage inline stylesheet missing');
const complete=await readFile(path.join(root,match[1]),'utf8');assert.equal(match[2],complete,'Entire CSS and original cascade must be preserved');
const external=html.replace(match[0],`<link rel="stylesheet" href="/${match[1]}">`),base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765';
const out=process.env.PERFORMANCE_QA_DIR;if(!out)throw Error('Set PERFORMANCE_QA_DIR outside the public root.');await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true}),rows=[];
try{
 for(const width of [320,390,768,1440])for(const theme of ['dark','light']){
  const context=await browser.newContext({viewport:{width,height:1000},colorScheme:theme,reducedMotion:'reduce'});
  const capture=async(document,label)=>{
   const page=await context.newPage(),requests=[];page.on('request',r=>requests.push(r.url()));
   await page.route(base+'/',r=>r.fulfill({body:document,contentType:'text/html'}));await page.goto(base+'/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   const state=await page.evaluate(()=>[...document.querySelectorAll('#nav,#nav *,#drawer,.hp-hero,.hp-hero *,#about,#about *')].map(e=>{
    const b=e.getBoundingClientRect(),c=getComputedStyle(e),properties=['display','position','fontFamily','fontSize','fontWeight','lineHeight','color','backgroundColor','padding','margin','gap','gridTemplateColumns','borderRadius'];
    return {rect:[b.x,b.y,b.width,b.height].map(v=>Math.round(v*100)/100),css:Object.fromEntries(properties.map(p=>[p,c[p]]))};
   }));
   if(label==='inline'){
    assert(!requests.some(u=>u.includes(match[1])),'Homepage should not request the separate complete CSS');
    await page.screenshot({path:path.join(out,`home-${width}-${theme}.png`)});
   }
   await page.close();return state;
  };
  assert.deepEqual(await capture(html,'inline'),await capture(external,'external'),`${width} ${theme} must render identically`);
  rows.push({width,theme,status:'PASS'});await context.close();
 }
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}}),page=await context.newPage();await page.goto(base+'/');
 assert.match(await page.locator('.hp-hero h1').evaluate(e=>getComputedStyle(e).fontFamily),/^Archivo,/);
 assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));await context.close();
 const result={completeCssBytes:Buffer.byteLength(complete),byteExactCss:'PASS',comparisons:rows,noJavaScript:'PASS',separateHomepageCssRequest:'none'};
 await writeFile(path.join(out,'homepage-css.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{await browser.close();}
