import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';

// Run serially, without competing browser tests. Each Lighthouse process starts cold.
const out=process.env.PERFORMANCE_OUT;
if(!out||!process.env.LIGHTHOUSE_CLI||!process.env.CHROME_PATH)throw Error('Set PERFORMANCE_OUT, LIGHTHOUSE_CLI and CHROME_PATH.');
const base=process.env.PERFORMANCE_BASE_URL||'http://127.0.0.1:8765';
const routes={home:'/',service:'/services/it-support/',packages:'/packages.html',projects:'/projects/',project:'/projects/fcg-cloud/',contact:'/contact/',booking:'/book-consultation/',catalogue:'/phone-catalogue/',estimator:'/price-estimator/',support:'/remote-support/'};
await mkdir(out,{recursive:true});
const records=[];
for(const [key,route]of Object.entries(routes)){
 if(process.env.PERFORMANCE_PAGES&&!process.env.PERFORMANCE_PAGES.split(',').includes(key))continue;
 for(const mode of (process.env.PERFORMANCE_MODES||'mobile,desktop').split(',')){
  const count=key==='home'?Number(process.env.PERFORMANCE_HOME_RUNS||3):1;
  for(let run=1;run<=count;run++){
   const file=path.join(out,`${key}-${mode}-${run}.json`);
   const args=[process.env.LIGHTHOUSE_CLI,base+route,'--only-categories=performance','--output=json',`--output-path=${file}`,'--chrome-flags=--headless --no-sandbox','--quiet'];
   if(mode==='desktop')args.push('--preset=desktop');
   if(key==='home'&&mode==='mobile'&&run===1)args.push('--save-assets');
   await new Promise((resolve,reject)=>{const p=spawn(process.execPath,args,{stdio:['ignore','ignore','pipe'],env:process.env});let errors='';p.stderr.on('data',d=>errors+=d);p.on('error',reject);p.on('close',code=>code?reject(Error(errors)):resolve());});
   const data=JSON.parse(await readFile(file,'utf8')),a=data.audits,value=id=>a[id]?.numericValue??null;
   const row={page:key,route,mode,run,score:Math.round(data.categories.performance.score*100),lcpMs:value('largest-contentful-paint'),fcpMs:value('first-contentful-paint'),tbtMs:value('total-blocking-time'),cls:value('cumulative-layout-shift'),speedIndexMs:value('speed-index'),ttfbMs:a.metrics?.details?.items?.[0]?.timeToFirstByte??null,serverResponseMs:value('server-response-time'),transferBytes:value('total-byte-weight'),requests:a['network-requests']?.details?.items?.length,jsExecutionMs:(a['mainthread-work-breakdown']?.details?.items||[]).filter(i=>['scriptEvaluation','scriptParseCompile'].includes(i.group)).reduce((n,i)=>n+i.duration,0),mainThreadMs:value('mainthread-work-breakdown'),warnings:data.runWarnings,fetchTime:data.fetchTime,version:data.lighthouseVersion,settings:data.configSettings};
   records.push(row);await writeFile(path.join(out,'summary.json'),JSON.stringify(records,null,2));
   console.log(JSON.stringify({...row,settings:undefined}));
  }
 }
}
