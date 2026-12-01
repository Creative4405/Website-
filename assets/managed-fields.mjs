export function renderManagedFields(container,fields,value,prefix,onChange){
 container.replaceChildren();for(const [key,f]of Object.entries(fields)){
  const box=document.createElement('div');box.className='ms-field ord-field';const label=document.createElement('label'),input=document.createElement(f.type==='enum'?'select':['notes','faults','problems','requirements','content','maintenance','functions'].includes(key)?'textarea':'input');
  input.id=prefix+key;input.name=key;label.htmlFor=input.id;label.textContent=f.label+(f.required?' *':'');input.required=f.required;
  if(f.type==='enum')for(const v of f.options){const option=document.createElement('option');option.value=v;option.textContent=key==='billing'?({monthly:'Monthly',annual:'Annual — quotation required',unsure:'Please advise'}[v]||v):v;input.append(option);}
  else if(input.tagName==='INPUT')input.type=f.type==='integer'?'number':f.type==='date'?'date':f.type==='url'?'url':'text';
  if(f.type==='integer'){input.min=f.min;input.max=f.max;input.step=1;input.inputMode='numeric';}else if(f.maxLength)input.maxLength=f.maxLength;
  input.value=String(value[key]??f.default);input.addEventListener('input',()=>{value[key]=f.type==='integer'?(input.value===''?null:Number(input.value)):input.value;onChange?.();});box.append(label,input);container.append(box);
 }
}
