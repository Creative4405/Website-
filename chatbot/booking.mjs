import {getQuotationSchema,cleanDraft,normalise} from './quotation.mjs?v=20261020-managed1';

let schemaPromise;
export function getBookingSchema(){
  return schemaPromise ||= Promise.all([fetch('/chatbot/booking.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Booking questions could not load. Please refresh or contact our team.');return r.json();}),getQuotationSchema()]).then(([schema,quotation])=>({...schema,services:quotation.services.map(s=>({id:s.id,label:schema.serviceLabels[s.id]||s.label})),phone:quotation.common.phone})).catch(e=>{schemaPromise=null;throw e;});
}
export function cleanBooking(value,schema){
  const source=value&&typeof value==='object'?value:{},data={version:1,services:[],acknowledgement:source.acknowledgement===true};
  for(const [key,rules]of Object.entries(schema.fields))data[key]=typeof source[key]==='string'?source[key].trim().slice(0,rules.maxLength):'';
  data.services=[...new Set((Array.isArray(source.services)?source.services:[]).filter(id=>schema.services.some(s=>s.id===id)))];
  data.source=['Website Form','FCG Virtual Assistant','Price Estimator','Managed Services'].includes(data.source)?data.source:'Website Form';
  if(source.estimator?.version===1&&source.estimator.kind==='cctv')data.estimator={version:1,kind:'cctv',configuration:JSON.parse(JSON.stringify(source.estimator.configuration))};
  data.language=['en','zu','nso'].includes(data.language)?data.language:'en';
  return data;
}
export function bookingIntent(input){
  const text=normalise(input);
  if(/\b(?:password|credit card|card number|bank pin)\b/.test(text))return '';
  if(/\b(?:site assessment|site inspection|site visit|on site assessment|on site visit|come and assess|come assess|come and inspect|come inspect|assess my|assess our)\b/.test(text))return 'On-Site Assessment';
  if(/\b(?:site survey|technical survey|technical site survey)\b/.test(text))return 'Technical Site Survey';
  if(/\b(?:phone consultation|telephone consultation|book a call|schedule a call)\b/.test(text))return 'Telephone Consultation';
  if(/\b(?:project discussion|discuss my project|discuss our project)\b/.test(text))return 'Project Discussion';
  if(/\b(?:book|schedule|request|arrange|need|want)\b/.test(text)&&/\b(?:consultation|appointment|meeting)\b/.test(text))return 'Online Consultation';
  return '';
}
export async function openBooking(draft,type='Online Consultation'){
  const [schema,quotation]=await Promise.all([getBookingSchema(),getQuotationSchema()]),quote=cleanDraft(draft,quotation);
  const data=cleanBooking({...quote,type,city:quote.location||'',source:draft.source==='Managed Services'?'Managed Services':'FCG Virtual Assistant'},schema);
  if(document.getElementById('booking-form')){
    const {initBooking}=await import('/assets/booking-form.mjs?v=20261020-managed1');(await initBooking()).prefill(data);return;
  }
  try{sessionStorage.setItem('fcg-booking-transfer-v1',JSON.stringify({expires:Date.now()+schema.retentionMinutes*60000,data}));}
  catch{throw Error('Your browser could not carry this brief. Open the booking page and enter your details there.');}
  location.assign('/book-consultation/#booking-form');
}
export function takeBookingTransfer(schema){
  try{const raw=sessionStorage.getItem('fcg-booking-transfer-v1');sessionStorage.removeItem('fcg-booking-transfer-v1');if(!raw)return null;const stored=JSON.parse(raw);return typeof stored.expires==='number'&&stored.expires>Date.now()?cleanBooking(stored.data,schema):null;}catch{return null;}
}
