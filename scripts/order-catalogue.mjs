// Derive prices from the existing approved knowledge, never from a second rate table.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
export async function buildOrderCatalogue(){
 const sources={};for(const file of ['chatbot/knowledge/packages.json','chatbot/knowledge/services.json','chatbot/estimator-pricing.json'])sources[file]=createHash('sha256').update(await readFile(path.join(root,file))).digest('hex');
 const packages=JSON.parse(await readFile(path.join(root,'chatbot/knowledge/packages.json'),'utf8')).items;
 const services=JSON.parse(await readFile(path.join(root,'chatbot/knowledge/services.json'),'utf8'));
 const categories=['Website & Digital Solutions','Hosting & Cloud Services','IT & Networking','Security Solutions','Business Communications','Digital Marketing & Branding'];
 const products=[];
 for(const [id,kind,service,category] of [['website','website','website',0],['cctv','cctv','security',3]]){const s=services.find(s=>s.id===service);products.push({id,engine:kind,service,category,name:kind==='website'?'Website Development & Redesign':'CCTV Installation',description:s.description,includes:[],source:s.url,classification:kind==='website'?'Order Request Available':'Site Assessment Required',maxQuantity:1});}
 for(const p of packages){
  if(!/^(it-support-|networking-wifi-|voip-packages-|access-control-intercom-|digital-marketing-|graphic-design-[0-5]$|cctv-packages-[45]$)/.test(p.id))continue;
  let period=/\/month|per month/i.test(p.price)?'monthly':/once-off|Once-Off/i.test(p.price+' '+p.name)?'once':null;
  const m=p.price.match(/(?:From\s+)?R([\d,]+)(?:\.(\d{2}))?/i);
  // Porting, cabling per point and nonstandard scopes remain custom quotations.
  if(/porting|per network point/i.test(p.price+' '+p.name))period=null;
  const cents=period&&m?Number(m[1].replaceAll(',',''))*100+Number(m[2]||0):null;
  const category=p.service==='it'||p.service==='networking'?2:p.service==='security'?3:p.service==='voip'?4:5;
  products.push({...p,category,classification:category===3||p.service==='networking'?'Site Assessment Required':cents===null?'Custom Quotation':'Order Request Available',maxQuantity:p.service==='voip'&&!/switchboard|porting/i.test(p.name)?20:1,amountCents:cents,period,priceMode:/^From/i.test(p.price)?'from':'fixed',vat:/excl.*VAT/i.test(p.price)?'Excludes VAT; official tax treatment and total will be confirmed.':'VAT treatment must be confirmed in the official quotation.',engine:/switchboard/i.test(p.name)?'extensions':'package'});
 }
 const custom=[
  ['website-maintenance','Website Maintenance & SEO','website',0,'Custom Quotation'],['software','Custom Software Development','software',0,'Custom Quotation'],
  ['hosting','Website Hosting','hosting',1,'Enquiry Only'],['email','Business Email Hosting','email',1,'Enquiry Only'],['domain','Domain Registration Enquiry','hosting',1,'Enquiry Only'],['cloud','Cloud & Email Solutions','hosting',1,'Enquiry Only'],
  ['server','Server & Network Configuration','networking',2,'Custom Quotation'],['alarm','Alarm Systems','alarm',3,'Site Assessment Required'],
  ['security-enquiry','Other Security Requirements','other',3,'Enquiry Only'],['telephone-installation','Telephone System Installation','voip',4,'Custom Quotation']
 ];
 for(const [id,name,service,category,classification] of custom){const detailsService={email:'hosting',software:'it',alarm:'security',other:'security'}[service]||service;const s=services.find(s=>s.id===detailsService);if(!s)throw Error('Unverified service details source: '+service);products.push({id,name,service,category,classification,engine:'enquiry',maxQuantity:1,description:category===1?'Tell us your requirements. Plans, availability, domain registration and renewal prices require confirmation by our team. No domain availability is promised.':id==='security-enquiry'?'Ask about your requirements. Electric fencing and gate motor installation are not verified catalogue offerings; availability must be confirmed.':'Scope and availability will be reviewed before an official quotation.',includes:[],source:s.url,terms:'Enquiry only; no automatic activation, confirmed appointment or purchase.'});}
 const managedSource=await readFile(path.join(root,'src/managed-services.json'),'utf8'),managed=JSON.parse(managedSource);
 for(const c of managed.categories){
  c.deviceLimits={};for(const id of c.plans){const p=products.find(p=>p.id===id);if(!p||!['monthly','annual'].includes(p.period))throw Error('Unverified managed package '+id);const limit=p.includes.join('; ').match(/up to (\d+) computers\/devices/i);if(limit)c.deviceLimits[id]=Number(limit[1]);}
  products.push({id:c.customProductId,name:'Custom Managed Service Plan — '+c.label,service:c.service,category:c.orderCategory,classification:c.id==='cctv'?'Site Assessment Required':'Custom Quotation',engine:'enquiry',maxQuantity:1,description:c.description,includes:[],source:'/managed-services/?category='+c.id+'#ms-configure',terms:managed.disclaimer+' '+managed.termsNotice,managedOnly:c.id});
 }
 const content={version:1,currency:'ZAR',sources,categories,products,managed,managedSourceHash:createHash('sha256').update(managedSource).digest('hex'),disclaimer:'You are submitting an order request, not making a payment or placing a confirmed purchase. Future Creative Group will verify pricing, availability, scope and applicable terms before issuing an official quotation or invoice.'};
 content.revision=createHash('sha256').update(JSON.stringify(content)).digest('hex');
 await writeFile(path.join(root,'chatbot/order-catalogue.json'),JSON.stringify(content,null,2)+'\n');return content;
}
