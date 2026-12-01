import assert from 'node:assert/strict';
import {mkdtemp,readFile,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync,spawn} from 'node:child_process';
import {fixture} from './order-test-fixture.mjs';
import {createRequire} from 'node:module';
const qa=process.env.MANAGED_PACKAGE_QA_DIR,zip=process.env.MANAGED_PACKAGE_ZIP,patch=process.env.MANAGED_UPDATE_ZIP,baseline=process.env.MANAGED_BASE_ZIP;assert(qa&&zip&&patch&&baseline,'Set managed package ZIP, patch, base and QA paths');await mkdir(qa,{recursive:true});
const full=await mkdtemp(path.join(tmpdir(),'fcg-managed-full-')),overlay=await mkdtemp(path.join(tmpdir(),'fcg-managed-update-'));
const py="import zipfile,sys,pathlib,hashlib,json; full,patch,base,a,b=sys.argv[1:]; safe=lambda z:all(not pathlib.PurePosixPath(n).is_absolute() and '..' not in pathlib.PurePosixPath(n).parts and n.split('/')[0] not in ['portal','fcgportal','auth','src','scripts','docs','private'] for n in z.namelist()); z=zipfile.ZipFile(full); p=zipfile.ZipFile(patch); old=zipfile.ZipFile(base); assert all(x.testzip() is None and safe(x) for x in [z,p,old]); z.extractall(a); old.extractall(b); p.extractall(b); assert all(pathlib.Path(a,n).read_bytes()==pathlib.Path(b,n).read_bytes() for n in z.namelist()); print(json.dumps({'files':len(z.namelist()),'patchFiles':len(p.namelist()),'crc':'PASS','safePaths':'PASS','overlayIdentity':'PASS'}))";
const extracted=spawnSync('python',['-c',py,zip,patch,baseline,full,overlay],{encoding:'utf8',windowsHide:true});assert.equal(extracted.status,0,extracted.stderr);const report={...JSON.parse(extracted.stdout),headerSuites:[],managedSuites:[],productionEmail:'NOT TESTED; local fixtures only'};
const autoload=path.resolve('fcgportal/vendor/autoload.php');
async function run(script,env){await new Promise((resolve,reject)=>{const p=spawn(process.execPath,['scripts/'+script],{windowsHide:true,stdio:'inherit',env:{...process.env,...env}});p.on('error',reject);p.on('close',code=>code?reject(Error('Extracted package test failed: '+script)):resolve())})}
const f=await fixture({root:full,autoload});
try{
 const env={PERFORMANCE_BASE_URL:f.base,HEADER_QA_DIR:qa+'/header',SIGNATURE_QA_DIR:qa+'/signature',TECH_HEADER_QA_DIR:qa+'/tech',NAVIGATION_QA_DIR:qa+'/navigation',HEADER_POLISH_QA_DIR:qa+'/polish'};
 for(const s of ['test-header-refinement.mjs','test-signature-header.mjs','test-tech-header-2.mjs','test-navigation.mjs','test-header-polish.mjs']){await run(s,env);report.headerSuites.push({script:s,status:'PASS'})}assert.equal(f.messages.length,0);report.headerFixtureMessages=0;
}finally{await f.close()}
for(const s of ['test-managed-api.mjs','test-managed-browser.mjs']){await run(s,{FCG_TEST_ROOT:full,FCG_TEST_AUTOLOAD:autoload,MANAGED_QA_DIR:qa+'/managed'});report.managedSuites.push({script:s,status:'PASS'})}
const p=await fixture({root:overlay,autoload}),require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),b=await chromium.launch({channel:'msedge',headless:true});
try{const page=await b.newPage({reducedMotion:'reduce'});for(const width of [390,1440])for(const theme of ['dark','light']){await page.setViewportSize({width,height:950});await page.goto(p.base+'/managed-services/',{waitUntil:'networkidle'});await page.locator('#ms-app:not([hidden])').waitFor();await page.evaluate(t=>document.documentElement.classList.toggle('light',t==='light'),theme);assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));assert.equal(await page.locator('#ms-plans article').count(),5)}assert.equal(p.messages.length,0);report.patchSmoke='PASS: four viewport/theme cases, no automatic email';}finally{await b.close();await p.close()}
report.status='PASS';await writeFile(qa+'/report.json',JSON.stringify(report,null,2));console.log('PASS: extracted full candidate, byte-identical patch overlay, five preserved header suites and both new managed API/browser suites.');
