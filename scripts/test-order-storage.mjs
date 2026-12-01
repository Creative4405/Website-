import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,utimes,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {evidence} from './order-test-fixture.mjs';
const store=(await mkdtemp(path.join(tmpdir(),'fcg-order-ledger-test-'))).replaceAll('\\','/');
const prefix=`require 'chatbot/server.php';require 'chatbot/order-server.php';$c=['storage'=>${JSON.stringify(store)}];`;
function run(code){return new Promise((resolve,reject)=>{const p=spawn('php',['-r',prefix+code],{windowsHide:true});let out='',err='';p.stdout.on('data',b=>out+=b);p.stderr.on('data',b=>err+=b);p.on('close',code=>resolve({code,out,err}));p.on('error',reject);});}
const reserve=`$r=fcg_order_ledger($c,static function(&$s){$e=$s['entries']['concurrent']??['reference'=>'FCG-ORD-2026-'.strtoupper(bin2hex(random_bytes(16))),'count'=>0,'expires'=>time()+604800];$e['count']++;$s['entries']['concurrent']=$e;return $e;});echo json_encode($r);`;
const rows=await Promise.all(Array.from({length:12},()=>run(reserve)));for(const r of rows)assert.equal(r.code,0,r.err);const references=rows.map(r=>JSON.parse(r.out).reference);assert.equal(new Set(references).size,1);const ledger=JSON.parse(await readFile(store+'/orders/receipts.json','utf8'));assert.equal(ledger.entries.concurrent.count,12);
let r=await run(`fcg_order_ledger($c,static function(&$s){$s['entries']['expired']=['expires'=>time()-1];});$n=fcg_order_ledger($c,static fn(&$s,$n)=>$n);echo $n;`);assert.equal(r.code,0,r.err);assert.equal(r.out,'1');assert((await readFile(store+'/orders/receipts.json','utf8')).includes(references[0]));
const orphan=store+'/orders/'+'a'.repeat(32)+'.tmp';await writeFile(orphan,'minimal receipt fixture');await utimes(orphan,new Date(Date.now()-7200000),new Date(Date.now()-7200000));r=await run(`echo fcg_order_ledger($c,static fn(&$s,$n,$temps)=>$temps);`);assert.equal(r.out,'1');await assert.rejects(stat(orphan));
await writeFile(store+'/orders/receipts.json','{corrupt');r=await run(`try{fcg_order_ledger($c,static fn(&$s)=>true);echo 'RESET';}catch(Throwable $e){echo 'BLOCKED';}`);assert.equal(r.out,'BLOCKED');assert.equal(await readFile(store+'/orders/receipts.json','utf8'),'{corrupt');
await evidence('storage',{status:'PASS',checks:['Twelve concurrent PHP writers retain a single reference and all updates','Expired receipts and orphan temp files prune without deleting current references','Corrupt receipt state fails closed instead of losing duplicate protection']});console.log('PASS: concurrent atomic receipts, expiry cleanup and corrupt-state safety.');
