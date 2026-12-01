import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises';
import {spawnSync,spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fixture} from './order-test-fixture.mjs';

const qa=process.env.SIGNATURE_HERO_PACKAGE_QA_DIR,fullZip=process.env.SIGNATURE_HERO_PACKAGE_ZIP,patch=process.env.SIGNATURE_HERO_UPDATE_ZIP,base=process.env.SIGNATURE_HERO_BASE_ZIP;
assert(qa&&fullZip&&patch&&base,'Set hero-slider package, update, base and private QA paths');await mkdir(qa,{recursive:true});
const full=await mkdtemp(path.join(tmpdir(),'fcg-hero-full-')),overlay=await mkdtemp(path.join(tmpdir(),'fcg-hero-overlay-'));
const py="import zipfile,sys,pathlib,json; full,patch,base,a,b=sys.argv[1:]; zs=[zipfile.ZipFile(n)for n in [full,patch,base]]; assert all(z.testzip()is None and len(z.namelist())==len(set(z.namelist())) and all(not pathlib.PurePosixPath(n).is_absolute()and'..'not in pathlib.PurePosixPath(n).parts and not n.startswith('\\\\') and n.split('/')[0]not in['src','scripts','docs','portal','fcgportal','auth','private'] for n in z.namelist())for z in zs); zs[0].extractall(a); zs[2].extractall(b); zs[1].extractall(b); assert set(zs[0].namelist())==set(zs[2].namelist())|set(zs[1].namelist()); assert all(pathlib.Path(a,n).read_bytes()==pathlib.Path(b,n).read_bytes()for n in zs[0].namelist()); print(json.dumps({'fullFiles':len(zs[0].namelist()),'patchFiles':len(zs[1].namelist()),'crc':'PASS','safePaths':'PASS','overlayIdentity':'PASS'}))";
const extracted=spawnSync('python',['-c',py,fullZip,patch,base,full,overlay],{encoding:'utf8',windowsHide:true});assert.equal(extracted.status,0,extracted.stderr);
const report=JSON.parse(extracted.stdout),autoload=path.resolve('fcgportal/vendor/autoload.php'),fixtureFull=await fixture({root:full,autoload});
try{
 await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['scripts/test-signature-hero.mjs'],{env:{...process.env,HERO_BASE_URL:fixtureFull.base,HERO_QA_DIR:qa+'/visual'},stdio:'inherit',windowsHide:true});child.on('error',reject);child.on('close',code=>code?reject(Error('Extracted hero-slider tests failed')):resolve());});
 assert.equal(fixtureFull.messages.length,0);report.fullBrowser='PASS: 100 five-slide layouts, 20 axe scans, eight outside-section comparisons, autoplay/keyboard/touch/no-JS/slow-network/fallback and existing CTA workflows';report.emails=0;
}finally{await fixtureFull.close();}
const fixturePatch=await fixture({root:overlay,autoload}),require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 for(const width of [390,1440])for(const theme of ['dark','light']){
  await page.setViewportSize({width,height:1000});await page.goto(fixturePatch.base+'/',{waitUntil:'networkidle'});await page.evaluate(theme=>document.documentElement.classList.toggle('light',theme==='light'),theme);
  assert.equal(await page.locator('.hp-timeline-step').count(),3);assert.equal(await page.locator('.hp-hero-slide').count(),5);await page.locator('[data-hero-goto="4"]').click();await page.waitForFunction(()=>document.getElementById('hero').dataset.slide==='4');await page.locator('[data-hero-goto="0"]').click();await page.waitForFunction(()=>document.getElementById('hero').dataset.slide==='0');assert.equal(await page.locator('.hp-bento-link').count(),6);assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
  assert.equal(await page.locator('#process a[href="/book-consultation/"]').count(),1);assert.equal((await page.request.get(fixturePatch.base+'/book-consultation/')).status(),200);
  await page.locator('.hp-hero-slide:not([hidden]) a[href="#quote-form"]').click();await page.locator('.q-progress').waitFor();assert.equal(await page.locator('#requestType').inputValue(),'Quotation / New Service');
 }
 assert.equal(fixturePatch.messages.length,0);report.patchBrowser='PASS: four viewport/theme cases; five slides and controls, six bento cards and three timeline steps retained, original booking route and quotation CTA; zero email';
}finally{await browser.close();await fixturePatch.close();}
report.status='PASS';await writeFile(qa+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
