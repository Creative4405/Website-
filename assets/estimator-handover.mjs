import {getEstimatorConfig,calculate,quotationAnswers,estimateSummary} from '/chatbot/estimator.mjs?v=20261019-reviews1';
const EDIT_KEY='fcg-estimator-edit-v1';
export function rememberEstimatorEdit(quote){
 try{sessionStorage.setItem(EDIT_KEY,JSON.stringify({expires:Date.now()+30*60000,quote}));}
 catch{throw Error('Your browser could not preserve this draft. Keep this form open and use another tab to view the estimator.');}
 location.assign('/price-estimator/');
}
export function takeEstimatorEdit(){
 try{const raw=sessionStorage.getItem(EDIT_KEY);sessionStorage.removeItem(EDIT_KEY);if(!raw)return null;const saved=JSON.parse(raw);return saved.expires>Date.now()?saved.quote:null;}catch{return null;}
}
export async function quoteFromEstimator(context,retained={}){
 const config=await getEstimatorConfig(),result=calculate(config,context.kind,context.configuration),service=context.kind==='website'?'website':'security';
 const draft={...retained,version:2,services:[...new Set([service,...(retained.services||[])])],source:'Price Estimator',language:retained.language||'en',requirements:retained.requirements||'Please review my selected '+(context.kind==='website'?'website development':'CCTV installation')+' configuration and prepare an official quotation.',answers:{...(retained.answers||{}),[service]:{...(retained.answers?.[service]||{}),...quotationAnswers(result)}},estimator:{version:1,kind:context.kind,configuration:result.configuration}};
 if(context.kind==='cctv')draft.location=result.configuration.city;
 const {openQuotation}=await import('/chatbot/quotation.mjs?v=20261020-managed1');await openQuotation(draft);
}
export async function bookingFromEstimator(context){
 const config=await getEstimatorConfig(),result=calculate(config,context.kind,context.configuration);
 if(result.kind!=='cctv')throw Error('Choose a CCTV configuration for a site assessment.');
 const summary=estimateSummary(result),requirements=Object.entries(summary).map(([k,v])=>k+': '+v).join('\n');
 const {getBookingSchema,cleanBooking}=await import('/chatbot/booking.mjs?v=20261020-managed1'),schema=await getBookingSchema();
 const data=cleanBooking({version:1,type:'On-Site Assessment',services:['security'],city:result.configuration.city,property:result.configuration.property==='home'?'Residential':result.configuration.property==='other'?'Other':'Commercial',requirements:requirements.slice(0,schema.fields.requirements.maxLength),source:'Price Estimator',language:'en',estimator:{version:1,kind:'cctv',configuration:result.configuration}},schema);
 try{sessionStorage.setItem('fcg-booking-transfer-v1',JSON.stringify({expires:Date.now()+schema.retentionMinutes*60000,data}));}
 catch{throw Error('Your browser could not carry these requirements. Please open the booking page and enter them there.');}
 location.assign('/book-consultation/#booking-form');
}
