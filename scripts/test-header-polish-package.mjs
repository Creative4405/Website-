import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync,spawn} from 'node:child_process';
import {fixture} from './order-test-fixture.mjs';
const zip=process.env.HEADER_POLISH_PACKAGE_ZIP;assert(zip,'Set HEADER_POLISH_PACKAGE_ZIP');
const expanded=await mkdtemp(path.join(tmpdir(),'fcg-header-polish-package-'));
const extraction=spawnSync('python',['-c','import zipfile,sys,pathlib; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; assert all(not pathlib.PurePosixPath(n).is_absolute() and ".." not in pathlib.PurePosixPath(n).parts and n.split("/")[0] not in ["portal","fcgportal","auth","src","scripts","docs","private"] for n in z.namelist()); z.extractall(sys.argv[2])',zip,expanded],{encoding:'utf8',windowsHide:true});assert.equal(extraction.status,0,extraction.stderr);
const f=await fixture({root:expanded,autoload:path.resolve('fcgportal/vendor/autoload.php')});
try{
 for(const script of ['test-header-refinement.mjs','test-signature-header.mjs','test-tech-header-2.mjs','test-navigation.mjs','test-header-polish.mjs'])await new Promise((resolve,reject)=>{const p=spawn(process.execPath,['scripts/'+script],{windowsHide:true,stdio:'inherit',env:{...process.env,PERFORMANCE_BASE_URL:f.base}});p.on('error',reject);p.on('close',code=>code?reject(Error('Extracted header test failed: '+script)):resolve());});
 assert.equal(f.messages.length,0,'Header tests must not send email');console.log('PASS: extracted header-polish archive header alignment, branding, controls, exact routes, dropdown/drawer keyboard, touch, focus and accessibility; no automatic email.');
}finally{await f.close();}
