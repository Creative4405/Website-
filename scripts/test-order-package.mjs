import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fixture,evidence} from './order-test-fixture.mjs';
const zip=process.env.ORDER_PACKAGE_ZIP;assert(zip,'Set ORDER_PACKAGE_ZIP to the verified local candidate');
const expanded=await mkdtemp(path.join(tmpdir(),'fcg-order-package-test-'));
const extraction=spawnSync('python',['-c','import zipfile,sys,pathlib; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; assert all(not pathlib.PurePosixPath(n).is_absolute() and ".." not in pathlib.PurePosixPath(n).parts for n in z.namelist()); z.extractall(sys.argv[2])',zip,expanded],{encoding:'utf8',windowsHide:true});assert.equal(extraction.status,0,extraction.stderr);
const f=await fixture({root:expanded,autoload:path.resolve('fcgportal/vendor/autoload.php')});
try{
 const catalogue=await(await fetch(f.base+'/chatbot/order-catalogue.json')).json(),post=await f.client();await new Promise(r=>setTimeout(r,2100));
 for(const helper of ['server','quotation-server','booking-server','estimator-server','support-server','support-cleanup','order-server','order-cleanup'])for(const method of ['GET','HEAD','POST'])assert.equal((await fetch(f.base+'/chatbot/'+helper+'.php',{method})).status,403);
 const data={version:1,revision:catalogue.revision,contact:{name:'Package Synthetic QA',company:'Internal fixture',email:'customer@example.com',phone:'+27 638095519',province:'Gauteng',city:'Tembisa',customerType:'Business',existing:'No'},requirements:{},items:[{productId:'it-support-1',quantity:1,configuration:{}}],consent:true,acknowledgement:false};
 const r=await post({action:'review',data});assert.equal(r.status,200,JSON.stringify(r));const p={action:'submit',data,token:r.body.token,confirmed:true},sent=await post(p);assert(sent.body.accepted,JSON.stringify(sent));assert.equal(f.messages.length,1);assert.equal((await post({...p,action:'status'})).body.reference,sent.body.reference);assert.equal((await post(p)).body.reference,sent.body.reference);assert.equal(f.messages.length,1);
 await evidence('package',{status:'PASS',checks:['ZIP CRC and safe paths','24 direct helper requests denied','Extracted catalogue/source hashes and shared API review','Extracted backend accepts one synthetic primary via retained vendor library','Durable receipt/status and duplicate suppression'],liveEmail:'NOT TESTED'});console.log('PASS: extracted ZIP helpers, catalogue, local SMTP, durable receipt and dedupe.');
}finally{await f.close();}
