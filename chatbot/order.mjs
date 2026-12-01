import {calculate,cleanConfiguration,money,todayZA} from './estimator.mjs?v=20261019-reviews1';
import {cleanManaged,managedPersistable} from './managed.mjs?v=20261020-managed1';
export {money};
export const periods={once:'Once-off',monthly:'Monthly',annual:'Annual'};
export function currentProduct(p,date=todayZA()){return !p.verifiedOn||(p.status==='published'&&p.verifiedOn<=date&&p.reviewAfter>=date);}
export function calculateOrder(catalogue,pricing,items,date=todayZA()){
 if(!Array.isArray(items)||!items.length||items.length>20)throw Error('Choose between 1 and 20 services.');
 const seen=new Set(),seenProducts=new Set(),managedProducts=new Set(),result={items:[],totals:{once:null,monthly:null,annual:null},custom:[],revision:catalogue.revision,vatNotice:'VAT is not calculated. VoIP prices exclude VAT; other tax treatment requires confirmation in the official quotation.'};
 for(const item of items){
  const p=catalogue.products.find(p=>p.id===item.productId);if(!p)throw Error('Choose a listed service.');
  if(!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>p.maxQuantity)throw Error('Check the service quantity.');
  let configuration=item.configuration||{},estimate;
  if(!configuration||typeof configuration!=='object'||Array.isArray(configuration))throw Error('Check the service options.');
  const managed=configuration.managed===undefined?null:cleanManaged(catalogue,p,configuration.managed,date);
  if(p.managedOnly&&!managed)throw Error('Configure the managed service requirements first.');
  if(managed&&item.quantity!==1)throw Error('A managed plan request has one scope. Edit its device or location requirements.');
  if((managed&&seenProducts.has(p.id))||managedProducts.has(p.id))throw Error('This managed plan is already in your basket. Edit its requirements instead.');seenProducts.add(p.id);if(managed)managedProducts.add(p.id);
  if(['website','cctv'].includes(p.engine)){
   configuration=cleanConfiguration(pricing,p.engine,configuration);estimate=calculate(pricing,p.engine,configuration,date);
  }else{
   configuration={...configuration};delete configuration.managed;
   if(managed&&p.engine==='extensions'){if(configuration.extensions!==undefined&&configuration.extensions!==managed.configuration.extensions)throw Error('Check the number of extensions.');configuration.extensions=managed.configuration.extensions;}
   const allowed=p.service==='voip'?{extensions:[1,1000],handsets:[0,1000],number:['new','existing','port','unsure'],installation:['remote','onsite','unsure']}:{};
   for(const key of Object.keys(configuration)){const rules=allowed[key];if(!rules)throw Error('Unsupported service option.');const v=configuration[key];if(typeof rules[0]==='number'?(!Number.isInteger(v)||v<rules[0]||v>rules[1]):!rules.includes(v))throw Error('Check the selected option.');}
   configuration={...configuration};let amount=currentProduct(p,date)?p.amountCents:null;
   if(managed&&managed.configuration.billing!==p.period)amount=null;
   if(p.engine==='extensions'){if(!Number.isInteger(configuration.extensions))throw Error('Choose the number of extensions.');if(amount!==null)amount*=Math.ceil(configuration.extensions/10);}
   const lines=Number.isSafeInteger(amount)?[{id:p.id,label:p.name,amountCents:amount*item.quantity,period:p.period,quantity:item.quantity}]:[];
   estimate={packageLabel:p.name,configuration,lines,custom:lines.length?[]:[{label:currentProduct(p,date)?'Scope and pricing require a custom quotation':'Package pricing requires renewed approval',period:p.period||'once'}],included:p.includes||[],configurationLabels:Object.entries(configuration).map(([k,v])=>[k,String(v)]),vatNotice:p.vat||result.vatNotice};
   if(p.service==='voip')estimate.custom.push({label:'Handsets, connectivity, installation, number requirements, usage charges and any additional service scope: confirm separately',period:'once'});
   if(managed){configuration.managed=managed.configuration;estimate.configuration=configuration;estimate.configurationLabels.push(...managed.labels);estimate.custom.push({label:catalogue.managed.termsNotice,period:'once'});if(managed.configuration.billing==='annual'&&p.period!=='annual')estimate.custom.push({label:'Annual pricing is not published. A monthly rate is not an annual contract price.',period:'annual'});if(managed.configuration.billing==='unsure')estimate.custom.push({label:'Billing period and price require confirmation.',period:'monthly'});}
  }
  const key=JSON.stringify([p.id,Object.entries(configuration).sort()]);if(seen.has(key))throw Error('This configuration is already in your basket. Edit its quantity instead.');seen.add(key);
  for(const line of estimate.lines){if(!Number.isSafeInteger(line.amountCents)||!Object.hasOwn(result.totals,line.period))throw Error('Pricing configuration needs review.');result.totals[line.period]=(result.totals[line.period]??0)+line.amountCents;}
  result.custom.push(...estimate.custom.map(c=>p.name+': '+c.label));result.items.push({productId:p.id,quantity:item.quantity,configuration,name:p.name,classification:p.classification,source:p.source,terms:p.terms||'',...estimate});
 }
 return result;
}
export const basketKey='fcg-order-basket-v1';
// Persist only non-contact configuration. Free text (including CCTV city) stays in memory.
export function persistableBasket(items,pricing,catalogue={}){return items.map(i=>{const p={productId:i.productId,quantity:i.quantity,configuration:{}};for(const [k,v] of Object.entries(i.configuration||{})){if(k==='managed'){const safe=managedPersistable(catalogue,v);if(safe)p.configuration.managed=safe;continue;}const field=pricing.fields?.[i.productId]?.[k];if(k==='city'||field?.type==='text')continue;if(typeof v==='number'||typeof v==='boolean'||Array.isArray(v)||typeof v==='string')p.configuration[k]=v;}return p;});}
