import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {spawn} from 'node:child_process';
import {spawnSync} from 'node:child_process';
import {readdir,utimes} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
import {createRequire} from 'node:module';
import {captureRequirements,missingQuestions,cleanDraft} from '../chatbot/quotation.mjs';

const root=path.resolve(import.meta.dirname,'..'),schema=JSON.parse(await readFile(path.join(root,'chatbot/quotation.json'),'utf8'));
const store=await mkdtemp(path.join(tmpdir(),'fcg-quotation-test-')),out=process.env.CHATBOT_QA_DIR||path.join(store,'qa');await mkdir(out,{recursive:true});
const checks=[],messages=[],recipients=[];let mode='accept';
let draft=captureRequirements({},'I need a website for my cleaning company.',schema,'website');
draft=captureRequirements(draft,'A new company website with five pages and business email.',schema,'website');
assert.deepEqual(draft.services,['website','email']);assert.equal(draft.answers.website.pages,'5');assert.equal(draft.answers.website.project,'New website');assert.equal(draft.answers.website.type,'Business / corporate website');assert.equal(draft.answers.website.email,'Yes');assert.equal(missingQuestions(draft,schema).length,0);
assert(!captureRequirements(draft,'my password is secret',schema).requirements.includes('secret'));
assert(!captureRequirements({},'I need a site assessment for cameras.',schema).services.includes('website'));
assert(!schema.services.some(s=>s.id==='gate'||s.id==='fibre'));assert.equal(schema.uploads.enabled,false);
assert.equal(cleanDraft({services:['website','not-a-service'],email:'x@example.com'},schema).services.length,1);
checks.push('Shared schema, multiple services, cleaning-company conversation extraction, missing-only questions, safe field allowlist and disabled uploads');
const smtp=net.createServer(socket=>{
  socket.setEncoding('utf8');socket.write('220 localhost FCG quotation test\r\n');let buffer='',data=false,message='';
  socket.on('data',chunk=>{buffer+=chunk;let end;while((end=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+2);
    if(data){if(line==='.') {data=false;messages.push(message);message='';if(mode==='drop'){socket.destroy();return;}socket.write('250 Accepted\r\n');}else message+=line+'\r\n';continue;}
    if(/^EHLO|^HELO/.test(line))socket.write('250-localhost\r\n250 SIZE 200000\r\n');
    else if(/^MAIL FROM/.test(line))socket.write(mode==='reject'?'550 Test rejection\r\n':'250 OK\r\n');
    else if(/^RCPT TO/.test(line)){recipients.push(line);assert(/(?:support|sales)@futurecreativegroup\.co\.za|qa\.customer@example\.com|helpdesk-fixture@example\.com/.test(line));if(mode==='ack-reject'&&line.includes('qa.customer@example.com')){socket.write('550 Test acknowledgement rejection\r\n');continue;}socket.write('250 OK\r\n');}
    else if(line==='DATA'){data=true;socket.write('354 Send data\r\n');}
    else if(line==='QUIT')socket.end('221 Bye\r\n');else socket.write('250 OK\r\n');
  }});
});
await new Promise(r=>smtp.listen(0,'127.0.0.1',r));
const probe=net.createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r));const base=`http://127.0.0.1:${port}`;
const config=path.join(store,'config.php'),statePath=path.join(store,'state/state.json');
await writeFile(config,`<?php return ['host'=>'127.0.0.1','port'=>${smtp.address().port},'username'=>'','password'=>'','encryption'=>'','from'=>'sales@futurecreativegroup.co.za','storage'=>'${path.join(store,'state').replaceAll('\\','/')}'];`);
const server=spawn(process.env.PHP_BINARY||'php',['-S',`127.0.0.1:${port}`,'-t',root],{windowsHide:true,env:{...process.env,FCG_ASSISTANT_CONFIG:config,FCG_ASSISTANT_TEST:'1'},stdio:['ignore','pipe','pipe']});let logs='';server.stderr.on('data',b=>logs+=b);
for(let i=0;i<60;i++){try{await fetch(base+'/chatbot/quotation.json');break;}catch{await new Promise(r=>setTimeout(r,100));}}
const client=async()=>{const response=await fetch(base+'/chatbot/api.php');assert.equal(response.status,200);const cookie=response.headers.get('set-cookie').split(';')[0],{csrf}=await response.json();return async body=>{const response=await fetch(base+'/chatbot/api.php',{method:'POST',headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},body:JSON.stringify({csrf,website:'',...body})});return {status:response.status,body:await response.json()};};};


try{const{default:run}=await import('./support-browser-checks.mjs');const report=await run({base,out,messages,setMode:value=>mode=value});assert(!/PHP (?:Fatal|Warning|Notice|Deprecated)/.test(logs));await writeFile(path.join(out,'support-browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));}finally{server.kill();await new Promise(r=>smtp.close(r));await writeFile(path.join(out,'support-browser-php.log'),logs);}
