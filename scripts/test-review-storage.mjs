import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,utimes,stat,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {evidence} from './review-test-fixture.mjs';

const store=(await mkdtemp(path.join(tmpdir(),'fcg-review-ledger-test-'))).replaceAll('\\','/');
const phpString=value=>"'"+value.replaceAll("'","\\'")+"'";
const prefix=`require 'chatbot/server.php';require 'chatbot/review-server.php';$c=['storage'=>${phpString(store)}];`;
function run(code){return new Promise((resolve,reject)=>{const p=spawn('php',['-r',prefix+code],{windowsHide:true});let out='',err='';p.stdout.on('data',b=>out+=b);p.stderr.on('data',b=>err+=b);p.on('close',code=>resolve({code,out,err}));p.on('error',reject);});}
const reserve=`$r=fcg_review_ledger($c,static function(&$s){$e=$s['entries']['concurrent']??['reference'=>'FCG-REV-2026-'.strtoupper(bin2hex(random_bytes(16))),'count'=>0,'expires'=>time()+604800];$e['count']++;$s['entries']['concurrent']=$e;return $e;});echo json_encode($r);`;
const rows=await Promise.all(Array.from({length:12},()=>run(reserve)));
for(const r of rows)assert.equal(r.code,0,r.err);
const refs=rows.map(r=>JSON.parse(r.out).reference);assert.equal(new Set(refs).size,1);
const file=store+'/reviews/receipts.json';let ledger=JSON.parse(await readFile(file,'utf8'));assert.equal(ledger.entries.concurrent.count,12);
let r=await run(`fcg_review_ledger($c,static function(&$s){$s['entries']['expired']=['expires'=>time()-1];});echo fcg_review_ledger($c,static fn(&$s,$n)=>$n);`);
assert.equal(r.code,0,r.err);assert.equal(r.out,'1');assert((await readFile(file,'utf8')).includes(refs[0]));
const orphan=store+'/reviews/'+'a'.repeat(32)+'.tmp';await writeFile(orphan,'Synthetic receipt fixture');await utimes(orphan,new Date(Date.now()-7200000),new Date(Date.now()-7200000));
r=await run(`echo fcg_review_ledger($c,static fn(&$s,$n,$temps)=>$temps);`);assert.equal(r.out,'1');await assert.rejects(stat(orphan));
// An interrupted/corrupt ledger must never silently reset duplicate protection.
const good=await readFile(file,'utf8');await writeFile(file,'{corrupt');
r=await run(`try{fcg_review_ledger($c,static fn(&$s)=>true);echo 'RESET';}catch(Throwable $e){echo 'BLOCKED';}`);assert.equal(r.out,'BLOCKED');assert.equal(await readFile(file,'utf8'),'{corrupt');await writeFile(file,good);
// A failed mutation preserves the prior committed receipt file.
r=await run(`try{fcg_review_ledger($c,static function(&$s){$s['entries']['bad']=['expires'=>time()+60];throw new RuntimeException('fixture');});}catch(Throwable $e){echo 'BLOCKED';}`);assert.equal(r.out,'BLOCKED');assert.equal(await readFile(file,'utf8'),good);
// Do not permit the configured receipt base to be under the document root.
const publicStore=path.resolve('docs').replaceAll('\\','/');r=await run(`$c['storage']=${phpString(publicStore)};try{fcg_review_ledger($c,static fn(&$s)=>true);echo 'PUBLIC';}catch(Throwable $e){echo 'BLOCKED';}`);assert.equal(r.out,'BLOCKED');
if(process.platform!=='win32'){assert.equal((await stat(store+'/reviews')).mode&0o777,0o700);for(const name of ['ledger.lock','receipts.json'])assert.equal((await stat(store+'/reviews/'+name)).mode&0o777,0o600);}
const checks=['Twelve concurrent PHP writers retain one reference and all updates','Expiry and orphan cleanup preserve current receipt','Corrupt state fails closed without resetting identity','Failed writes preserve prior committed receipt','Public document-root storage rejected','Explicit0700 directory/0600 receipt modes (POSIX verified when available)'];
await evidence('storage',{status:'PASS',checks,platform:process.platform});console.log('PASS: '+checks.length+' review private-storage groups.');
