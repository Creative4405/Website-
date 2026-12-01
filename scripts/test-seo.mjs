import assert from 'node:assert/strict';
import {readFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createRequire} from 'node:module';

const root=path.resolve(import.meta.dirname,'..'),read=rel=>readFile(path.join(root,rel),'utf8'),out=await mkdtemp(path.join(tmpdir(),'fcg-seo-test-')),reportFile=path.join(out,'audit.json');
await promisify(execFile)('python',['scripts/audit-seo.py','--output',reportFile],{cwd:root,windowsHide:true});
const audit=JSON.parse(await readFile(reportFile,'utf8')),pages=JSON.parse(await read('src/seo-pages.json')),config=JSON.parse(await read('src/seo.json'));
assert.deepEqual(audit.issues,[]);assert.deepEqual(audit.duplicates,{title:{},description:{}});assert.deepEqual(audit.sitemapErrors,[]);
const eligible=Object.values(pages).filter(p=>p.indexable).map(p=>p.canonical).sort();assert.deepEqual([...audit.sitemapUrls].sort(),eligible);assert.equal(new Set(eligible).size,eligible.length);
for(const [url,page]of Object.entries(audit.pages)){
  const html=await read(page.file);assert.deepEqual(page.canonical,[config.origin+url]);assert.equal(page.headings.filter(h=>h.level===1).length,1);
  const blocks=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].flatMap(m=>{const data=JSON.parse(m[1]);return data['@graph']||[data];});
  const ids=blocks.map(b=>b['@id']).filter(Boolean);assert.equal(new Set(ids).size,ids.length,url+' duplicate schema ids');
  assert(blocks.some(b=>b['@type']==='Organization'));assert(blocks.some(b=>b['@type']==='WebSite'));assert(!blocks.some(b=>['Review','AggregateRating','GeoCoordinates','LocalBusiness'].includes(b['@type'])));
  const org=blocks.find(b=>b['@type']==='Organization');assert.equal(org.telephone,'+27115680279');assert(!org.address);assert(!org.geo);assert.equal(org.contactPoint.hoursAvailable.opens,'08:00');
  if(url!=='/')assert(blocks.some(b=>b['@type']==='BreadcrumbList'));
  if(/^\/services\/[^/]+\/$/.test(url)){const service=blocks.find(b=>b['@type']==='Service');assert(service);assert.equal(service.provider['@id'],config.origin+'/#organization');assert(html.includes('SEO_CONTEXT:START'));}
  assert.equal(page.robots.includes('noindex'),config.noindex.includes(url));
}
const robots=await read('robots.txt');for(const resource of ['assets','services','projects','book-consultation'])assert(!robots.includes('Disallow: /'+resource));assert(robots.includes('Sitemap: '+config.origin+'/sitemap.xml'));
const htaccess=await read('.htaccess');assert(htaccess.includes('R=301'));assert(htaccess.includes('GET|HEAD'));assert(htaccess.includes('portal|fcgportal|auth|chatbot'));assert(htaccess.includes('CF-Visitor'));assert(htaccess.includes('fcg_private'));assert(!htaccess.includes('includeSubDomains'));
const phone=await read('phone-catalogue/index.html');assert(!phone.includes("availability: 'https://schema.org/InStock'"));assert(phone.includes('angle-${index + 1}.webp'));
console.log(`PASS: ${audit.publicHtmlPages} pages, ${eligible.length} canonical sitemap URLs, complete metadata, schema contracts, headings, local references, image dimensions and indexing policy. Apache redirects still require a hosting smoke test.`);
if(process.env.PLAYWRIGHT_MODULE){
  const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE),browser=await chromium.launch({headless:true,channel:process.env.PORTFOLIO_BROWSER_CHANNEL||'msedge'}),base=process.env.PORTFOLIO_BASE_URL||'http://127.0.0.1:8765';
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(const slug of Object.keys(config.serviceContext)){
      await page.goto(base+'/services/'+slug+'/',{waitUntil:'networkidle'});assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),slug+' overflow');await page.locator('.seo-questions summary').first().click();assert(await page.locator('.seo-questions details').first().getAttribute('open')!==null);
    }
    if(process.env.AXE_MODULE){
      const {default:AxeBuilder}=require(process.env.AXE_MODULE);
      for(const light of [false,true]){await page.evaluate(value=>document.documentElement.classList.toggle('light',value),light);const result=await new AxeBuilder({page}).include('.seo-context').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();assert.deepEqual(result.violations,[],JSON.stringify(result.violations));}
    }
    await page.goto(base+'/contact/',{waitUntil:'networkidle'});assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));assert(await page.getByRole('link',{name:'Book a Consultation',exact:true}).count()>0);
    await page.goto(base+'/phone-catalogue/',{waitUntil:'networkidle'});assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)));assert(await page.locator('img[src$=".webp"]').count()>4);
    const broken=await page.locator('img').evaluateAll(images=>images.filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src));assert.deepEqual(broken,[]);assert(!await page.locator('[type="application/ld+json"]').evaluateAll(scripts=>scripts.some(s=>s.textContent.includes('InStock'))));
    assert.deepEqual(errors,[]);console.log('PASS: seven mobile service FAQ pages and catalogue WebP images/runtime structured data.');
  }finally{await browser.close();}
}
