import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fixture,feedback} from './review-test-fixture.mjs';
const zip=process.env.REVIEW_PACKAGE_ZIP;assert(zip,'Set REVIEW_PACKAGE_ZIP');
const expanded=await mkdtemp(path.join(tmpdir(),'fcg-reviews-package-'));
const extraction=spawnSync('python',['-c','import zipfile,sys,pathlib; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; assert all(not pathlib.PurePosixPath(n).is_absolute() and ".." not in pathlib.PurePosixPath(n).parts and n.split("/")[0] not in ["portal","fcgportal","auth","src","scripts","docs","private"] for n in z.namelist()); z.extractall(sys.argv[2])',zip,expanded],{encoding:'utf8',windowsHide:true});assert.equal(extraction.status,0,extraction.stderr);
const f=await fixture({root:expanded,autoload:path.resolve('fcgportal/vendor/autoload.php')}),checks=[];
const out=process.env.REVIEW_QA_DIR||expanded;await mkdir(out,{recursive:true});
try{
 for(const helper of ['server','quotation-server','booking-server','estimator-server','support-server','support-cleanup','order-server','order-cleanup','review-server','review-cleanup'])for(const method of ['GET','HEAD','POST'])assert.equal((await fetch(f.base+'/chatbot/'+helper+'.php',{method})).status,403);
 const post=await f.client();await new Promise(r=>setTimeout(r,2100));const data=feedback(),review=await post({action:'review',data});assert.equal(review.status,200);
 const payload={action:'submit',data,token:review.body.token,confirmed:true},sent=await post(payload);assert(sent.body.accepted);assert.equal(f.messages.length,2);assert.equal((await post({...payload,action:'status'})).body.reference,sent.body.reference);assert.equal((await post(payload)).body.reference,sent.body.reference);assert.equal(f.messages.length,2);
 checks.push('ZIP CRC/safe paths/private exclusions,30 helper denials, extracted review backend+retained PHPMailer, primary+ack fixture, stable receipt/status/dedupe');
 const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({headless:true,channel:'msedge'}),errors=[];
 try{
  const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(f.base)&&r.status()>=400)errors.push(r.status()+' '+r.url());});
  for(const width of [320,1440]){await page.setViewportSize({width,height:900});assert.equal((await page.goto(f.base+'/client-reviews/',{waitUntil:'networkidle'})).status(),200);await page.locator('#review-next:enabled').waitFor();assert.equal(await page.locator('.crv-project').count(),5);assert.equal(await page.locator('.crv-review').count(),0);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
  await page.goto(f.base+'/projects/cm-alarm-security/',{waitUntil:'networkidle'});await page.locator('.lead-cta').first().click();await page.waitForURL('**/#quote-form');await page.locator('#cf').waitFor();assert.match(await page.locator('#messageField').inputValue(),/CM Alarm Security/);assert.equal(f.messages.length,2);
  assert.deepEqual(errors,[]);checks.push('Extracted mobile/desktop reviews JS/schema and five screenshot cards; similar-project quotation prefill; no extra email or failed local assets');
 }finally{await browser.close();}
 await writeFile(path.join(out,'package.json'),JSON.stringify({status:'PASS',checks,syntheticMessages:f.messages.length,liveDelivery:'NOT TESTED',expanded},null,2));console.log('PASS: '+checks.join('; '));
}finally{await f.close();}
