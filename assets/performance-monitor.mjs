// Explicit local diagnostic: ?fcg-perf=1. No beacon, storage, cookies or remote collector.
import {onLCP,onCLS,onINP,onFCP,onTTFB} from './vendor/web-vitals-6.2.3.mjs';
const metrics={};
const record=({name,value,rating})=>{metrics[name]={value,rating};};
for(const observe of [onLCP,onCLS,onINP,onFCP,onTTFB])observe(record,{reportAllChanges:true});
window.fcgPerformance=Object.freeze({
  snapshot:()=>JSON.parse(JSON.stringify(metrics)),
  print:()=>console.table(metrics)
});
console.info('FCG performance diagnostics enabled. Use fcgPerformance.print(). Values describe this visit only; INP appears after a qualifying interaction. Nothing is transmitted.');
