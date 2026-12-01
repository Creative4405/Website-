// Shared service definitions, chat extraction, session handover and HTTP client.
// This module has no email-sending implementation; both entry points use api.php.
let schemaPromise;
export const normalise = value => String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function getQuotationSchema() {
  if (!schemaPromise) schemaPromise=fetch('/chatbot/quotation.json',{cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error('Quotation questions could not be loaded. Please refresh or contact our team.');return r.json();}).catch(e=>{schemaPromise=null;throw e;});
  return schemaPromise;
}
export function matchService(value,schema) {
  const text=normalise(value);
  return schema.services.find(s=>s.id===value||normalise(s.label)===text||s.aliases.some(a=>normalise(a)===text))?.id || '';
}
export function cleanDraft(value,schema) {
  const source=value&&typeof value==='object'?value:{};
  const draft={version:2,services:[],answers:{}};
  for(const [key,rules] of Object.entries(schema.common))if(typeof source[key]==='string')draft[key]=source[key].trim().slice(0,rules.maxLength);
  for(const id of Array.isArray(source.services)?source.services:[]){if(schema.services.some(s=>s.id===id)&&!draft.services.includes(id))draft.services.push(id);}
  for(const service of schema.services){const supplied=source.answers?.[service.id];if(!supplied||typeof supplied!=='object')continue;const answers={};for(const field of service.fields)if(typeof supplied[field.id]==='string')answers[field.id]=supplied[field.id].trim().slice(0,field.maxLength);draft.answers[service.id]=answers;}
  draft.language=['en','zu','nso'].includes(draft.language)?draft.language:'en';
  draft.source=['Website Form','FCG Virtual Assistant','Price Estimator','Managed Services'].includes(draft.source)?draft.source:'Website Form';
  if(source.estimator?.version===1&&['website','cctv'].includes(source.estimator.kind)&&source.estimator.configuration&&typeof source.estimator.configuration==='object')draft.estimator={version:1,kind:source.estimator.kind,configuration:JSON.parse(JSON.stringify(source.estimator.configuration))};
  return draft;
}
const numberWords={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30};
export function captureRequirements(draft,input,schema,context='') {
  const next=cleanDraft(draft,schema),text=normalise(input);
  if(/\b(password|bank pin|credit card|card number)\b/.test(text))return next;
  let detected=[];
  for(const s of schema.services){if(s.id==='other')continue;if(s.aliases.some(a=>normalise(a)!=='site'&&(' '+text+' ').includes(' '+normalise(a)+' ')))detected.push(s.id);}
  if(detected.includes('email'))detected=detected.filter(id=>id!=='hosting'||/\bhosting\b/.test(text));
  if(detected.includes('alarm')||detected.includes('access'))detected=detected.filter(id=>id!=='security'||/\bcctv|cameras?\b/.test(text));
  if(detected.includes('software'))detected=detected.filter(id=>id!=='it');
  if(detected.includes('graphic')&&!/\bdigital marketing|social media\b/.test(text))detected=detected.filter(id=>id!=='digital');
  if(!detected.length&&!next.services.length&&schema.services.some(s=>s.id===context))detected=[context];
  next.services=[...new Set([...next.services,...detected])];
  const email=input.match(/[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);if(email)next.email=email[0];
  const phone=input.match(/(?:\+\d{1,3}|0)\d[\d ()-]{6,17}\d/);if(phone)next.phone=phone[0];
  const name=input.match(/(?:my name is|i am called)\s+([\p{L} '\-]{2,80}?)(?:[,.;]|\s+and\s|$)/iu);if(name)next.name=name[1].trim();
  const location=input.match(/(?:located in|based in|installation in)\s+([\p{L} '\-]{2,100}?)(?:[,.;]|\s+and\s|$)/iu);if(location)next.location=location[1].trim();
  const answers=id=>(next.answers[id] ||= {});
  const count=noun=>{const m=text.match(new RegExp('\\b(\\d+|'+Object.keys(numberWords).join('|')+') (?:'+noun+')\\b'));return m?String(numberWords[m[1]]||m[1]):'';};
  if(next.services.includes('website')){
    const a=answers('website');
    if(/\bredesign|existing website|refresh\b/.test(text))a.project='Redesign';else if(/\bnew (?:company |business )?(?:web)?site|new company website\b/.test(text))a.project='New website';
    if(/\b(?:e commerce|ecommerce|online store|sell products)\b/.test(text)){a.type='E-commerce store';a.ecommerce='Yes';}
    else if(/\b(?:company|business|corporate) (?:web)?site\b/.test(text))a.type='Business / corporate website';
    if(count('pages?'))a.pages=count('pages?');
    if(/\b(?:with|need|and|require) (?:professional )?business email\b/.test(text))a.email='Yes';
    if(/\b(?:need|with|require) (?:website )?hosting\b/.test(text))a.hosting='Yes';
    if(/\bno domain|not registered|need a domain\b/.test(text))a.domain='Not registered';
    if(/\bcontact form|booking|online payment\b/.test(text))a.features=input.slice(0,1000);
  }
  if(next.services.includes('security')){const a=answers('security');if(count('cameras?'))a.cameras=count('cameras?');if(/\bresidential|home\b/.test(text))a.property='Residential';if(/\bcommercial|office|shop\b/.test(text))a.property='Commercial';if(/\bnew installation|install\b/.test(text))a.job='New installation';if(/\bupgrade\b/.test(text))a.job='Upgrade';}
  if(next.services.includes('networking')){const a=answers('networking');if(count('users?|devices?'))a.users=count('users?|devices?');if(/\bhome|residential\b/.test(text))a.property='Residential';if(/\boffice|commercial|shop\b/.test(text))a.property='Commercial';if(/\bwi fi|wifi\b/.test(text))a.scope=/\bcabling\b/.test(text)?'Both':'Wi-Fi';else if(/\bcabling\b/.test(text))a.scope='Cabling';}
  if(next.services.includes('voip')&&count('users?|extensions?'))answers('voip').extensions=count('users?|extensions?');
  if(next.services.includes('email')&&count('(?:email )?accounts?|mailboxes'))answers('email').accounts=count('(?:email )?accounts?|mailboxes');
  const domain=input.match(/(?:domain(?: is)?\s*[:=]?\s*)([a-z0-9][a-z0-9.-]+\.[a-z]{2,})\b/i);if(domain)for(const id of ['website','hosting','email'])if(next.services.includes(id))answers(id).domain=domain[1];
  // Retain service requirements, not a full transcript or contact-only messages.
  if(input.length>20&&!email&&!phone&&!name&&/\b(need|want|require|looking|new|redesign|with|install|upgrade)\b/.test(text)&&next.services.length){next.requirements=[next.requirements,input.trim()].filter(Boolean).join('\n').slice(-3000);}
  return cleanDraft(next,schema);
}
export const missingQuestions=(draft,schema)=>draft.services.flatMap(id=>(schema.services.find(s=>s.id===id)?.fields||[]).filter(f=>f.required&&!draft.answers[id]?.[f.id]).map(field=>({service:id,field})));
export function draftSummary(draft,schema) {
  const rows=[['Selected services',draft.services.map(id=>schema.services.find(s=>s.id===id)?.label).filter(Boolean).join(', ')||'Choose in the form']];
  for(const [key,rules] of Object.entries(schema.common))if(draft[key]&&!['source','language'].includes(key))rows.push([rules.label,draft[key]]);
  for(const id of draft.services){const s=schema.services.find(s=>s.id===id);for(const field of s?.fields||[])if(draft.answers[id]?.[field.id])rows.push([s.label+' — '+field.label,draft.answers[id][field.id]]);}
  return rows;
}
const transferKey='fcg-quotation-transfer-v2';
export async function openQuotation(draft) {
  const schema=await getQuotationSchema(),safe=cleanDraft({...draft,source:draft.estimator?'Price Estimator':draft.source==='Managed Services'?'Managed Services':draft.source==='Website Form'?'Website Form':'FCG Virtual Assistant'},schema);
  if(document.getElementById('cf')){
    const {initQuotation}=await import('/assets/quotation-form.mjs?v=20261020-managed1');const ui=await initQuotation();await ui.prefill(safe);return;
  }
  try{sessionStorage.setItem(transferKey,JSON.stringify({expires:Date.now()+schema.retentionMinutes*60000,data:safe}));}
  catch{throw Error('Your browser could not carry these details to the form. Keep this conversation open and use the homepage quotation form.');}
  location.assign('/#quote-form');
}
export function takeQuotationTransfer(schema) {
  try{const raw=sessionStorage.getItem(transferKey);sessionStorage.removeItem(transferKey);if(!raw)return null;const stored=JSON.parse(raw);return stored.expires>Date.now()?cleanDraft(stored.data,schema):null;}catch{return null;}
}
export class QuotationClient {
  constructor(kind='quotation'){this.kind=kind;this.csrf='';this.sessionPromise=null;this.today=null;}
  async session(){if(this.csrf)return;if(!this.sessionPromise)this.sessionPromise=fetch('/chatbot/api.php',{credentials:'same-origin',cache:'no-store'}).then(async r=>{const body=await r.json();if(!r.ok)throw Error(body.error||'The enquiry service is unavailable.');this.csrf=body.csrf;this.today=body.today;this.supportUploads=body.supportUploads;}).finally(()=>this.sessionPromise=null);return this.sessionPromise;}
  async request(action,data,extra={}){
    await this.session();let response;
    try{response=await fetch('/chatbot/api.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,kind:this.kind,csrf:this.csrf,data,...extra}),signal:AbortSignal.timeout(30000)});}
    catch{const e=Error('We could not confirm the request status. Use “Check submission status” before making another request.');e.uncertain=action==='submit';throw e;}
    let result;try{result=await response.json();}catch{const e=Error('The quotation service returned an unexpected response. Please check the submission status or contact our team.');e.uncertain=action==='submit';throw e;}
    if(!response.ok){if(response.status===403)this.csrf='';const e=Error(result.error||'The quotation request could not be processed.');e.retryable=result.retryable===true;e.uncertain=result.uncertain===true;e.reviewRequired=result.reviewRequired===true;e.reference=result.reference;e.status=response.status;throw e;}
    return result;
  }
}
