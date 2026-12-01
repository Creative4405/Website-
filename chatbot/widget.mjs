import {AssistantEngine} from './engine.mjs?v=20261020-managed1';
import {getQuotationSchema,captureRequirements,missingQuestions,draftSummary,openQuotation} from './quotation.mjs?v=20261020-managed1';
import {bookingIntent,openBooking} from './booking.mjs?v=20261020-managed1';

const el = (tag, cls, text) => {const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const button = (label, fn, cls='action') => {const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
const KNOWLEDGE_URL='/assets/performance/knowledge-de0cb2f892604886.json';
const safeLink = (label,url) => {
  const a=el('a','link',label);const parsed=new URL(url,location.origin);
  if (!['https:','mailto:'].includes(parsed.protocol) && !(parsed.origin===location.origin && url.startsWith('/'))) return a;
  a.href=parsed.href;if(parsed.protocol==='https:' && parsed.origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer';}return a;
};

export async function mount(root, launcher) {
  const response=await fetch(KNOWLEDGE_URL,{cache:'force-cache'});if(!response.ok)throw Error('Knowledge unavailable');
  const knowledge=await response.json(),engine=new AssistantEngine(knowledge),quoteSchema=await getQuotationSchema();
  let language='en', draft={version:2,services:[],answers:{}}, pending=false, epoch=0, quoteNode, currentQuestion;
  const panel=el('section','panel'); panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','fcg-title');panel.setAttribute('aria-modal','false');panel.id='fcg-panel';launcher.setAttribute('aria-controls',panel.id);
  const header=el('header','header'), head=el('div','header-main');
  const logo=el('img','brand');logo.src=knowledge.company.logo;logo.alt='';
  const title=el('h2','title',knowledge.company.assistant);title.id='fcg-title';
  const tools=el('div','tools');
  const restart=button('↻',()=>{if(pending)return;epoch++;engine.reset();draft={version:2,services:[],answers:{}};quoteNode=null;currentQuestion=null;log.replaceChildren();welcome();composer.hidden=false;input.value='';input.focus();},'icon');restart.setAttribute('aria-label','Restart conversation and clear details');
  const minimise=button('−',()=>toggle(false),'icon');minimise.setAttribute('aria-label','Minimise assistant');
  const close=button('×',()=>toggle(false),'icon');close.setAttribute('aria-label','Close assistant');
  tools.append(restart,minimise,close);head.append(logo,title,tools);header.append(head,el('p','subtitle',knowledge.company.subtitle));
  const languageRow=el('div','language-row'), languageSelect=el('select');languageSelect.setAttribute('aria-label','Preferred language');
  for(const [code,lang] of Object.entries(knowledge.languages)){const option=el('option','',lang.label);option.value=code;languageSelect.append(option);}
  languageSelect.addEventListener('change',()=>{language=languageSelect.value;draft.language=language;if(language!=='en')message(knowledge.languages[language].notice);else message('I’ll continue in English.');});
  languageRow.append(el('span','','Company knowledge · Guided assistance'),languageSelect);
  const log=el('div','log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-relevant','additions');log.setAttribute('aria-label','Conversation');
  const composer=el('div','composer'), chatForm=el('form'), input=el('textarea');input.rows=1;input.maxLength=1500;input.placeholder='Ask about a service or package…';input.setAttribute('aria-label','Your message');
  const send=el('button','send','↑');send.type='submit';send.setAttribute('aria-label','Send message');
  const foot=el('p','footnote');foot.append('Rule-based assistant · ',safeLink('Privacy',knowledge.company.privacy));
  chatForm.append(input,send);composer.append(chatForm,foot);panel.append(header,languageRow,log,composer);root.append(panel);
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();toggle(false);}});
  input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();chatForm.requestSubmit();}});
  chatForm.addEventListener('submit',event=>{event.preventDefault();const value=input.value.trim();if(!value||pending)return;input.value='';ask(value);});
  function scroll(){requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight;});}
  function message(text,user=false){const node=el('div','message'+(user?' user':''));node.append(el('p','speaker',user?'YOU':'FCG VIRTUAL ASSISTANT'),el('div','bubble',text));log.append(node);scroll();return node;}
  function actions(node, items){const row=el('div','actions');for(const item of items)row.append(button(item.label,()=>ask(item.value)));node.append(row);}
  function menu(node){actions(node,[...knowledge.services.map(s=>({label:s.label,value:s.label})),{label:'Our Projects',value:'Our Projects'},{label:'Request a Quotation',value:'Request a quotation'},{label:'Speak to Our Team',value:'Speak to our team'}]);node.append(safeLink('Request IT Support','/remote-support/'));}
  function welcome(){const node=message("Hello! 👋 Welcome to Future Creative Group.\n\nI'm your FCG Virtual Assistant.\n\nI can help you explore our IT services, website development, CCTV and security systems, networking, cloud hosting, business email, VoIP and digital solutions.\n\nHow can I assist you today?");menu(node);}
  function render(response){
    const node=message(response.text);
    if(response.menu)menu(node);
    if(response.links)response.links.forEach(link=>node.append(safeLink(link.label,link.url)));
    if(response.actions)actions(node,response.actions);
    if(response.packages){
      let shown=0;
      const next=()=>{response.packages.slice(shown,shown+3).forEach(p=>{
        const card=el('article','package');card.append(el('h3','',p.name),el('div','price',p.price),el('p','',p.description));
        const details=el('details');details.append(el('summary','','Inclusions & payment notes'));const ul=el('ul');p.includes.forEach(i=>ul.append(el('li','',i)));details.append(ul,el('p','terms',p.bestFor),el('p','terms',p.terms),el('p','terms','Verified '+p.verifiedOn),safeLink('View published package',p.source));card.append(details);node.insertBefore(card,more);
      });shown+=3;more.hidden=shown>=response.packages.length;scroll();};
      const more=button('Show more packages',next,'action more');node.append(more);next();
    }
    if(response.quote)startQuote(response.service);
    scroll();
  }
  async function ask(text){
    if(pending)return;
    const bookingType=bookingIntent(text);
    if(bookingType){
      message(text,true);draft=captureRequirements(draft,text,quoteSchema,engine.service);quoteNode=null;currentQuestion=null;
      const onsite=['On-Site Assessment','Technical Site Survey'].includes(bookingType);
      const node=message(onsite?'You can request a site assessment with Future Creative Group. Our team will review your requirements and contact you to confirm availability and any applicable assessment fees.':'You can request a consultation with Future Creative Group. Your preferred date and time are a request; our team will contact you to confirm availability.');
      const row=el('div','actions');row.append(button(onsite?'Request Site Assessment':'Book a Consultation',async()=>{
        if(pending)return;pending=true;try{await openBooking({...draft,language},bookingType);toggle(false);}catch(error){message(error.message);}finally{pending=false;}
      },'action primary'));node.append(row);scroll();return;
    }
    if(quoteNode){answerGuided(text);return;}
    message(text,true);const typing=el('div','typing','FCG is preparing a response…');typing.setAttribute('role','status');log.append(typing);scroll();const version=epoch;
    await new Promise(resolve=>setTimeout(resolve,230));typing.remove();if(version!==epoch)return;const response=engine.reply(text);draft=captureRequirements(draft,text,quoteSchema,engine.service);render(response);
  }
  function toggle(open=panel.hidden){panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));launcher.setAttribute('aria-label',open?'Minimise FCG Virtual Assistant':'Open FCG Virtual Assistant');if(open){const contact=document.querySelector('.fcg-contact-main[aria-expanded="true"]');contact?.click();if(!quoteNode)input.focus();else quoteNode.querySelector('input,select,button')?.focus();}else launcher.focus();}
  // Keep the panel within the visible viewport when a phone keyboard opens.
  const viewport=()=>{if(window.visualViewport && visualViewport.width<541){panel.style.height=Math.max(180,Math.min(690,visualViewport.height-100))+'px';const keyboard=innerHeight-visualViewport.height-visualViewport.offsetTop;panel.style.bottom=(keyboard>50?keyboard+16:84)+'px';}else{panel.style.height='';panel.style.bottom='';}};
  window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);
  function startQuote(service){
    draft={...draft,...engine.memory,language,source:'FCG Virtual Assistant'};
    if(!draft.services.length&&service)draft.services=[service];
    quoteNode=message('I can prepare your quotation request using the details we have discussed. I will ask only for missing project details, then you can check and edit everything in the website form.');
    nextQuestion();
  }
  function cancelGuide(){quoteNode=null;currentQuestion=null;message('The guided request is paused. Nothing has been submitted. Your captured details remain available in this conversation.');input.focus();}
  function nextQuestion(){
    if(!draft.services.length){
      currentQuestion={serviceChoice:true};const node=message('Which service would you like a quotation for?');
      const row=el('div','actions');for(const service of quoteSchema.services)row.append(button(service.label,()=>{draft.services=[service.id];nextQuestion();}));row.append(button('Cancel',cancelGuide));node.append(row);scroll();return;
    }
    currentQuestion=missingQuestions(draft,quoteSchema)[0];
    if(currentQuestion){
      const {field}=currentQuestion,node=message(field.label+' You can choose "Not sure" if you need advice.');const row=el('div','actions');
      for(const choice of field.options||['Not sure'])row.append(button(choice,()=>answerGuided(choice)));
      row.append(button('Continue in quotation form',showDraft),button('Cancel',cancelGuide));node.append(row);scroll();input.focus();return;
    }
    showDraft();
  }
  function answerGuided(text){
    message(text,true);
    if(/^(cancel|stop)$/i.test(text.trim())){cancelGuide();return;}
    if(!currentQuestion){draft=captureRequirements(draft,text,quoteSchema,engine.service);showDraft();return;}
    if(currentQuestion.serviceChoice){draft=captureRequirements(draft,text,quoteSchema,engine.service);nextQuestion();return;}
    const {service,field}=currentQuestion;
    draft=captureRequirements(draft,text,quoteSchema,service);
    let answer=field.options?field.options.find(o=>o.toLowerCase()===text.trim().toLowerCase()):text.trim();
    // Structured extraction can recognise a natural answer that includes several facts.
    answer ||= draft.answers[service]?.[field.id];
    if(!answer){message('Please select one of the listed options, or choose Not sure.');return;}
    (draft.answers[service] ||= {})[field.id]=answer.slice(0,field.maxLength);nextQuestion();
  }
  function showDraft(){
    currentQuestion=null;const node=message('Here is your captured quotation brief. Open the existing quotation form to edit these details and add any missing contact information. No request is sent until you review and confirm it there.');
    const summary=el('dl','review');for(const [label,value]of draftSummary(draft,quoteSchema))summary.append(el('dt','',label),el('dd','',value));node.append(summary);
    const row=el('div','actions');row.append(button('Open prefilled quotation form',async()=>{
      if(pending)return;pending=true;
      try{await openQuotation({...draft,language,source:'FCG Virtual Assistant'});quoteNode=null;currentQuestion=null;toggle(false);document.querySelector('#cf #serviceSelect')?.focus({preventScroll:true});}
      catch(error){message(error.message);}
      finally{pending=false;}
    },'action primary'),button('Continue guided questions',nextQuestion),button('Cancel',cancelGuide));node.append(row);scroll();
  }
  welcome();return {toggle};
}
