import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile} from 'node:fs/promises';
import {spawnSync,spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fixture} from './order-test-fixture.mjs';

const qa=process.env.BENTO_PACKAGE_QA_DIR,fullZip=process.env.BENTO_PACKAGE_ZIP,patch=process.env.BENTO_UPDATE_ZIP,base=process.env.BENTO_BASE_ZIP;
assert(qa&&fullZip&&patch&&base,'Set bento package, update, base and private QA paths');await mkdir(qa,{recursive:true});
const full=await mkdtemp(path.join(tmpdir(),'fcg-bento-full-')),overlay=await mkdtemp(path.join(tmpdir(),'fcg-bento-overlay-'));
const py="import zipfile,sys,pathlib,json; full,patch,base,a,b=sys.argv[1:]; zs=[zipfile.ZipFile(n)for n in [full,patch,base]]; assert all(z.testzip()is None and len(z.namelist())==len(set(z.namelist())) and all(not pathlib.PurePosixPath(n).is_absolute()and'..'not in pathlib.PurePosixPath(n).parts and n.split('/')[0]not in['src','scripts','docs','portal','fcgportal','auth','private'] for n in z.namelist())for z in zs); zs[0].extractall(a); zs[2].extractall(b); zs[1].extractall(b); assert set(zs[0].namelist())==set(zs[2].namelist())|set(zs[1].namelist()); assert all(pathlib.Path(a,n).read_bytes()==pathlib.Path(b,n).read_bytes()for n in zs[0].namelist()); print(json.dumps({'fullFiles':len(zs[0].namelist()),'patchFiles':len(zs[1].namelist()),'crc':'PASS','safePaths':'PASS','overlayIdentity':'PASS'}))";
const extracted=spawnSync('python',['-c',py,fullZip,patch,base,full,overlay],{encoding:'utf8',windowsHide:true});assert.equal(extracted.status,0,extracted.stderr);
const report=JSON.parse(extracted.stdout),autoload=path.resolve('fcgportal/vendor/autoload.php'),f=await fixture({root:full,autoload});
try{
 await new Promise((resolve,reject)=>{const p=spawn(process.execPath,['scripts/test-services-bento.mjs'],{env:{...process.env,BENTO_BASE_URL:f.base,BENTO_QA_DIR:qa+'/visual'},stdio:'inherit',windowsHide:true});p.on('error',reject);p.on('close',code=>code?reject(Error('Extracted bento browser tests failed')):resolve());});
 assert.equal(f.messages.length,0);report.fullBrowser='PASS: 22 layouts, six axe scans, six outside-section baseline comparisons, all six keyboard and mouse destinations, touch and no-JS';report.emails=0;
}finally{await f.close();}
const p=await fixture({root:overlay,autoload}),require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({reducedMotion:'reduce'});
 for(const width of [390,1440])for(const theme of ['dark','light']){
  await page.setViewportSize({width,height:950});await page.goto(p.base+'/',{waitUntil:'networkidle'});await page.evaluate(t=>document.documentElement.classList.toggle('light',t==='light'),theme);
  assert.equal(await page.locator('.hp-bento-link').count(),6);assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
  for(const card of await page.locator('.hp-bento-link').all()){const href=await card.getAttribute('href');assert.equal((await page.request.get(p.base+href)).status(),200);assert(await card.evaluate(e=>{const a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();return Math.abs(a.width-b.width)<1&&Math.abs(a.height-b.height)<1;}));}
 }
 assert.equal(p.messages.length,0);report.patchBrowser='PASS: four viewport/theme cases, whole-card coverage and all six service URLs; no email';
}finally{await browser.close();await p.close();}
report.status='PASS';await writeFile(qa+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
