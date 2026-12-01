// Explicit real SMTP test. Both messages go only to the company sales mailbox.
import assert from 'node:assert/strict';
import {mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {spawn} from 'node:child_process';

if(!process.argv.includes('--send')){console.log('Use --send with FCG_ASSISTANT_CONFIG pointing to private SMTP settings. Sends one labelled booking test and its acknowledgement, both to sales.');process.exit(0);}
assert(process.env.FCG_ASSISTANT_CONFIG,'Set FCG_ASSISTANT_CONFIG to the private SMTP file');
const root=path.resolve(import.meta.dirname,'..'),dir=await mkdtemp(path.join(tmpdir(),'fcg-booking-live-test-')),config=path.join(dir,'config.php');
const phpString=value=>"'"+value.replaceAll('\\','/').replaceAll("'","\\'")+"'";
await writeFile(config,`<?php $bookingTestSettings=require ${phpString(process.env.FCG_ASSISTANT_CONFIG)}; $bookingTestSettings['storage']=__DIR__.'/state'; return $bookingTestSettings;`);
const probe=net.createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r));const base=`http://127.0.0.1:${port}`;
const server=spawn(process.env.PHP_BINARY||'php',['-S',`127.0.0.1:${port}`,'-t',root],{windowsHide:true,env:{...process.env,FCG_ASSISTANT_CONFIG:config,FCG_ASSISTANT_TEST:''},stdio:['ignore','ignore','pipe']});let log='';server.stderr.on('data',b=>log+=b);
try{
  for(let i=0;i<60;i++){try{await fetch(base+'/chatbot/booking.json');break;}catch{await new Promise(r=>setTimeout(r,100));}}
  const session=await fetch(base+'/chatbot/api.php'),cookie=session.headers.get('set-cookie').split(';')[0],{csrf}=await session.json();await new Promise(r=>setTimeout(r,2100));
  const post=async body=>{const r=await fetch(base+'/chatbot/api.php',{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie,Origin:base},body:JSON.stringify({csrf,kind:'booking',website:'',...body})});const result=await r.json();if(!r.ok)throw Error(result.error||'Booking API did not accept the test');return result;};
  const data={version:1,name:'FCG INTERNAL BOOKING TEST',company:'Future Creative Group internal QA',email:'sales@futurecreativegroup.co.za',phone:'+27 63 809 5519',type:'Online Consultation',services:['website'],requirements:'AUTHORISED SYNTHETIC TEST ONLY. Do not schedule an appointment or dispatch staff. Verifying booking sales email and acknowledgement.',preferredDate:new Date(Date.now()+7*86400000).toISOString().slice(0,10),period:'Flexible',contact:'Email',communication:'Discuss with the team',notes:'INTERNAL TEST - no actual customer appointment requested.',source:'Website Form',language:'en',acknowledgement:true};
  const review=await post({action:'review',data}),result=await post({action:'submit',data,token:review.token,confirmed:true});assert.equal(result.accepted,true);assert.equal(result.status,'Request Received');
  const duplicate=await post({action:'submit',data,token:review.token,confirmed:true});assert.equal(duplicate.reference,result.reference);assert.equal(duplicate.duplicate,true);
  assert(!/PHP (?:Fatal|Warning|Notice|Deprecated)/.test(log));
  const report={...result,recipient:'sales@futurecreativegroup.co.za',expectedMessages:result.acknowledgement==='accepted'?2:1,inboxReceiptVerified:false,duplicateSuppressed:duplicate.duplicate,scope:'Local PHP endpoint using real SMTP; hosted PHP is not tested'};
  if(process.env.BOOKING_LIVE_REPORT)await writeFile(process.env.BOOKING_LIVE_REPORT,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{server.kill();if(process.env.BOOKING_LIVE_REPORT)await writeFile(process.env.BOOKING_LIVE_REPORT+'.php.log',log);}
