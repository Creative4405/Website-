// Non-monetary requirements. Prices remain in the existing order calculator.
export const managedCategory=(c,id)=>c.managed?.categories.find(x=>x.id===id);
export const managedFields=(c,category)=>({...category.fields,...c.managed.commonFields});
export const managedDefaults=(c,category)=>({category:category.id,...Object.fromEntries(Object.entries(managedFields(c,category)).map(([k,f])=>[k,f.default]))});
export function cleanManaged(c,p,value,date){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Check the managed service requirements.');
 const category=managedCategory(c,value.category);if(!category||![...category.plans,category.customProductId].includes(p.id))throw Error('Choose a plan for the selected managed service.');
 const fields=managedFields(c,category),out={category:category.id},labels=[['Managed service',category.label]];
 if(Object.keys(value).some(k=>k!=='category'&&!Object.hasOwn(fields,k)))throw Error('Unsupported managed service option.');
 for(const [k,f]of Object.entries(fields)){
  if(f.required&&!Object.hasOwn(value,k))throw Error('Complete '+f.label.toLowerCase()+'.');
  const v=Object.hasOwn(value,k)?value[k]:f.default;
  if(f.type==='integer'){if(!Number.isInteger(v)||v<f.min||v>f.max)throw Error('Check '+f.label.toLowerCase()+'.');out[k]=v;}
  else if(f.type==='enum'){if(!f.options.includes(v))throw Error('Choose a listed '+f.label.toLowerCase()+'.');out[k]=v;}
  else{
   if(typeof v!=='string'||[...v.trim()].length>f.maxLength||/\p{Cs}/u.test(v)||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v))throw Error('Check '+f.label.toLowerCase()+'.');out[k]=v.trim();
   if(/\b(?:password|otp|pin|access code)\s*[:=]\s*\S+/i.test(v))throw Error('Remove confidential credentials from your requirements.');
   if(out[k]&&f.type==='url'){let u;try{u=new URL(out[k]);}catch{throw Error('Enter a full http or https website URL.');}if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('Enter a public website URL without credentials.');}
   if(out[k]&&f.type==='domain'&&!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(out[k]))throw Error('Enter a domain name without a password, path or email address.');
   if(out[k]&&f.type==='date'){const d=new Date(out[k]+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(out[k])||!Number.isFinite(d.valueOf())||d.toISOString().slice(0,10)!==out[k]||out[k]<date||out[k]>String(Number(date.slice(0,4))+2)+date.slice(4))throw Error('Choose a preferred start date within the next two years.');}
  }
  if(out[k]!==''&&out[k]!==undefined)labels.push([f.label,String(out[k])]);
 }
 const limit=category.deviceLimits?.[p.id];if(limit&&out.devices>limit)throw Error(`This published plan covers up to ${limit} devices. Choose a tailored plan for this requirement.`);
 return {configuration:out,labels,category};
}
export function managedPersistable(c,value){const category=managedCategory(c,value?.category);if(!category)return undefined;const fields=managedFields(c,category);return {category:category.id,...Object.fromEntries(Object.entries(value).filter(([k])=>['integer','enum'].includes(fields[k]?.type)))};}
