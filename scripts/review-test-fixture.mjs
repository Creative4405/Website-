import {fixture as orderFixture} from './order-test-fixture.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';

// The existing SMTP fixture is isolated on loopback and uses temporary private
// state. No production SMTP configuration or customer mailbox is opened.
export async function fixture(options={}){
 const f=await orderFixture(options);
 return {...f,client:async()=>{
  const response=await fetch(f.base+'/chatbot/api.php');
  if(response.status!==200)throw new Error('Review test API unavailable');
  const session=await response.json(),cookie=response.headers.get('set-cookie').split(';')[0];
  const post=async(body,options={})=>{
   const r=await fetch(f.base+'/chatbot/api.php',{method:'POST',headers:{Cookie:cookie,Origin:f.base,'Content-Type':'application/json',...options.headers},body:JSON.stringify({kind:'review',csrf:session.csrf,website:'',...body})});
   return {status:r.status,body:await r.json()};
  };
  post.cookie=cookie;
  return post;
 }};
}
export async function evidence(name,data){
 const out=process.env.REVIEW_QA_DIR||path.join(tmpdir(),'fcg-review-qa');
 await mkdir(out,{recursive:true});
 await writeFile(path.join(out,name+'.json'),JSON.stringify(data,null,2));
}
export function feedback(overrides={}){
 return {version:1,name:'Synthetic Review QA',company:'Internal fixture only',email:'customer@example.com',phone:'+27 63 809 5519',service:'website',projectReference:'SYNTHETIC-NO-CUSTOMER-PROJECT',review:'The fixture checks literal text handling: <script>alert(1)</script>. This is not a customer testimonial.',rating:null,serviceDate:'2026-01',recommend:'prefer_not_say',contactConsent:true,publicationConsent:false,display:{mode:'anonymous',showCompany:false,logoRequested:false},acknowledgement:true,...overrides};
}
