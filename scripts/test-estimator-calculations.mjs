import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {calculate,defaults,quotationAnswers} from '../chatbot/estimator.mjs';
const root=path.resolve(import.meta.dirname,'..'),config=JSON.parse(await readFile(path.join(root,'chatbot/estimator-pricing.json'),'utf8')),date='2026-10-17',cases=[];
const add=(kind,values,expected,c=config,d=date)=>cases.push({kind,input:{...defaults(c,kind),...values},expected,c,date:d});
add('website',{},299900);add('website',{type:'corporate',package:'business',pages:10},599900);add('website',{type:'ecommerce',package:'ecommerce',pages:15},1299900);add('website',{type:'redesign',package:'redesign',pages:7},499900);add('website',{type:'landing',package:'custom',pages:1},null);add('website',{type:'custom',package:'custom'},null);
add('website',{pages:12,features:['contact','whatsapp','gallery','login','custom'],hosting:'new',domain:'new',email:'yes',maintenance:'yes',timeframe:'urgent'},299900);
for(const cameras of [4,8,16,32,33,64,256])add('cctv',{system:'ip',recorderType:cameras<=64?'nvr':'custom',channels:[4,8,16,32,64].find(n=>n>=cameras)||64,cameras,storage:'30',city:'Tembisa',specifications:['outdoor','human'],cableMeters:150},cameras<=32?({4:499900,8:899900,16:1699900,32:2999900}[cameras]):null);
add('cctv',{system:'analogue',recorderType:'dvr',cameras:8,channels:8},899900);add('cctv',{system:'upgrade',recorderType:'existing'},null);add('cctv',{system:'solar',cameras:3,specifications:['human','pan-tilt','night'],monitor:'22'},1500000);
add('website',{features:['contact','whatsapp','seo']},299900);
add('website',{features:['contact','whatsapp','gallery','blog','booking','store','payment','login','catalogue','languages','seo','custom']},299900);
add('website',{},null,config,'2027-02-01');add('cctv',{system:'solar',specifications:['human','pan-tilt']},null,config,'2027-02-01');
const rates=structuredClone(config);rates.policy.additionalRates={status:'published',verifiedOn:'2026-10-15',reviewAfter:'2027-01-15'};rates.website.additionalPageCents=12345;rates.website.featureRates.gallery=10001;rates.website.subscriptions.hosting.amountCents=9999;rates.website.subscriptions.domain.amountCents=17777;rates.cctv.materialsCentsPerMeter=175;rates.cctv.packages[0].includedCableMeters=100;
add('website',{pages:7,features:['gallery','contact'],hosting:'new',domain:'new'},334591,rates);add('cctv',{system:'ip',recorderType:'nvr',cableMeters:125},504275,rates);add('cctv',{system:'ip',recorderType:'nvr',cableMeters:75},499900,rates);
const labour=structuredClone(rates);labour.cctv.installationCents=30000;add('cctv',{system:'ip',recorderType:'nvr',cameras:8,channels:8},929900,labour);add('cctv',{system:'ip',recorderType:'nvr'},499900,labour);
const unapproved=structuredClone(rates);unapproved.policy.additionalRates.status='unconfigured';add('website',{pages:7,hosting:'new'},299900,unapproved);
const store=await mkdtemp(path.join(tmpdir(),'fcg-estimator-calc-')),bridge=path.join(store,'calculate.php');
await writeFile(bridge,`<?php require ${JSON.stringify(path.join(root,'chatbot/estimator-server.php').replaceAll('\\','/'))};$cases=json_decode(stream_get_contents(STDIN),true);$out=[];foreach($cases as$x){try{$r=fcg_estimator_calculate($x['c'],$x['kind'],$x['input'],$x['date']);$out[]=['result'=>$r,'answers'=>fcg_estimator_answers($r)];}catch(Throwable $e){$out[]=['error'=>$e->getMessage()];}}echo json_encode($out);`);
const php=spawnSync('php',[bridge],{input:JSON.stringify(cases),encoding:'utf8',windowsHide:true});assert.equal(php.status,0,php.stderr);const server=JSON.parse(php.stdout);
for(const [i,x]of cases.entries()){const actual=calculate(x.c,x.kind,x.input,x.date);assert.deepEqual(server[i].result,actual,'PHP/browser parity '+i);assert.deepEqual(server[i].answers,quotationAnswers(actual));assert.equal(actual.totals.once,x.expected,'Expected cents '+i);assert.equal(actual.lines.length,new Set(actual.lines.map(x=>x.id)).size);assert(actual.vatNotice.includes('not'));if(x.c===config)assert.equal(actual.totals.monthly,null);if(x.date==='2027-02-01')assert.equal(actual.included.length,0);}
const periodic=calculate(rates,'website',{...defaults(rates,'website'),hosting:'new',domain:'new'},date);assert.equal(periodic.totals.monthly,9999);assert.equal(periodic.totals.annual,17777);assert.equal(periodic.totals.once,299900);
const invalid=[['website',{pages:1.5}],['website',{pages:0}],['website',{pages:'5'}],['website',{features:['invented']}],['website',{amountCents:1}],['website',{type:'ecommerce',package:'starter'}],['cctv',{system:'ip',recorderType:'dvr'}],['cctv',{system:'analogue',recorderType:'nvr'}],['cctv',{system:'solar',recorderType:'nvr'}],['cctv',{cameras:8,channels:4,recorderType:'nvr'}],['cctv',{cameras:257}],['cctv',{city:'bad\nlocation'}],['cctv',{ups:'true'}]];
const bad=invalid.map(([kind,values])=>({kind,input:{...defaults(config,kind),...values},c:config,date}));const rejected=spawnSync('php',[bridge],{input:JSON.stringify(bad),encoding:'utf8',windowsHide:true});assert.equal(rejected.status,0,rejected.stderr);const rejectedPhp=JSON.parse(rejected.stdout);
for(const [i,x]of bad.entries()){assert.throws(()=>calculate(x.c,x.kind,x.input,date));assert(rejectedPhp[i].error);}
console.log(JSON.stringify({calculationCases:cases.length,invalidCases:invalid.length,phpBrowserParity:true,integerCents:true,approvedRecurringRatesFixtureOnly:true,missingRatesRemainUnknown:true}));
