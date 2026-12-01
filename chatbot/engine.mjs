export const normalize = value => String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const has = (text, phrase) => (` ${text} `).includes(` ${normalize(phrase)} `);
const match = (text, phrases) => phrases.some(p => has(text, p));
export const fallback = "I don't have enough verified information to answer that confidently. Would you like me to forward your enquiry to our sales team?";

export class AssistantEngine {
  constructor(knowledge) { this.k = knowledge; this.reset(); }
  reset() { this.service = null; this.last = ''; this.memory = {}; this.turns = []; }
  serviceById(id) { return this.k.services.find(s => s.id === id); }
  detect(text) {
    const ranked = Object.entries(this.k.synonyms).map(([id, words]) => ({ id, score: words.reduce((n, word) => n + (has(text, word) ? normalize(word).split(' ').length * 2 : 0), 0) })).sort((a,b) => b.score-a.score);
    return ranked[0]?.score ? ranked.filter(x => x.score === ranked[0].score).map(x => x.id) : [];
  }
  remember(input) {
    const email = input.match(/[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    const phone = input.match(/(?:\+27|0)\d[\d ()-]{7,17}\d/);
    const name = input.match(/(?:my name is|i am called)\s+([\p{L} '\-]{2,80})/iu);
    if (email) this.memory.email = email[0];
    if (phone) this.memory.phone = phone[0];
    if (name) this.memory.name = name[1].trim();
    this.turns.push(input); if (this.turns.length > 30) this.turns.shift();
  }
  reply(input) {
    this.remember(input);
    const t = normalize(input);
    const intent = key => match(t, this.k.intents[key]||[]);
    if (/\b(?:password|credit card|card number|bank pin)\b/.test(t)) return {text:'Please do not share passwords, payment card details or PINs. Describe the service you need without confidential information.', links:[{label:'Privacy notice',url:'/privacy/'}]};
    if (intent('reviews')) return {text:'Visit our Client Reviews page to share feedback or learn how publication works. '+(this.k.company.reviewPublicationCount>0?'Read the customer feedback approved for publication there.':'No customer testimonials have been approved for publication yet.')+' Feedback is checked privately for authenticity and publication permission before it can appear. Our project portfolio shows existing delivered website work.',links:[{label:'Client Reviews',url:'/client-reviews/'},{label:'Share Your Experience',url:'/client-reviews/#share-experience'},{label:'Client project stories',url:'/client-reviews/#success-stories'}]};
    if (intent('successStories')) return {text:'Explore five client website projects with approved screenshots, project objectives and documented deliverables. These project stories are separate from customer reviews; no measured sales or satisfaction results are claimed.',links:[{label:'Client success stories',url:'/client-reviews/#success-stories'},{label:'All website projects',url:'/projects/'}]};
    const project = this.k.projects.find(p => has(t,p.name) || has(t,p.id) || (p.id==='fcg-cloud' && /\b(project|built|portfolio|design)\b/.test(t) && has(t,'fcg cloud')));
    if (project && (project.id !== 'fcg-cloud' || /\b(project|built|portfolio|design)\b/.test(t))) return {text:`${project.name} — ${project.category}\n\n${project.description}\n\nServices delivered: ${project.services.join(', ')}.${project.note ? '\n'+project.note : ''}`, links:[{label:'Project details',url:project.page},{label:'Visit project website',url:project.url},{label:'All projects',url:'/projects/'}]};
    if (intent('projects')) return {text:'Explore selected website projects delivered by Future Creative Group. Choose a project to see its purpose and the services delivered.', actions:this.k.projects.map(p=>({label:p.name,value:p.name+' project'})),links:[{label:'Our Projects',url:'/projects/'}]};
    if (intent('team')) return this.team();
    const detected = this.detect(t);
    if (detected.length === 1) this.service = detected[0];
    const unsupportedManaged=this.k.faq.some(f=>f.id==='unsupported'&&match(t,f.phrases));
    if(!unsupportedManaged&&(intent('managedServices')||(!intent('price')&&(/\b(managed|maintenance|maintain|monthly|every month)\b/.test(t)&&/\b(it|computers?|devices?|cctv|cameras?|website|hosting|email|voip|pbx|telephone)\b/.test(t))))){
      const category=/\bcctv|\bcameras?\b/.test(t)?'cctv':/\bwebsite|\bweb site\b/.test(t)?'website-care':/\bemail|\bmailbox/.test(t)?'email':/\bhosting|\bcloud\b/.test(t)?'hosting':/\bvoip|\bpbx|\btelephone/.test(t)?'voip':'it';
      const text=category==='cctv'?'Provide your CCTV system details and request a maintenance assessment.':category==='website-care'?'Explore website care options and submit the requirements for your existing website.':'Explore the existing published plans or request a tailored managed-service quotation.';
      return {text:text+' Prices, scope, availability and any service agreement must be confirmed by Future Creative Group. No subscription is activated by an enquiry.',links:[{label:'Explore Managed Service Plans',url:'/managed-services/?category='+category+'#plans-section'},{label:'Configure a Tailored Quote',url:'/managed-services/?category='+category+'#ms-configure'},...(category==='cctv'?[{label:'Book Site Assessment',url:'/book-consultation/?type=assessment#booking-form'}]:[])]};
    }
    if (intent('quote')) return {text:'Let’s prepare a quotation enquiry. You can review and edit every detail before choosing Submit Enquiry.',quote:true,service:this.service};
    const problem=/\b(not receiving|not sending|not working|slow|slowly|crash|crashing|error|broken|problem|fault|troubleshoot|troubleshooting|cannot connect|cant connect|wont start)\b/.test(t)&&/\b(laptop|computer|outlook|email|windows|microsoft|printer|network|wifi|wi fi|voip|server|hosting|website|internet)\b/.test(t);
    if(!intent('price')&&(problem||/\b(remote support|request it support|support centre|support center|technical support)\b/.test(t))){const category=/\boutlook|\bemail/.test(t)?'email-outlook':/\bmicrosoft|\b365/.test(t)?'microsoft365':/\bwi fi|\bwifi/.test(t)?'wifi':/\bnetwork|\binternet/.test(t)?'network':/\bprinter/.test(t)?'printer':/\bvoip|\btelephone/.test(t)?'voip':/\bserver/.test(t)?'server':/\bhosting/.test(t)?'hosting':/\bwebsite/.test(t)?'website':'computer';return {text:'You can submit an IT support request describing the problem. Future Creative Group’s technical team will review it and contact you about the next steps. Some issues may need an on-site assessment. Please do not share passwords, OTPs or remote-session credentials here.',links:[{label:/\boutlook|\bemail/.test(t)?'Request IT Support':'Open Support Centre',url:'/remote-support/?category='+category}]};}
    if (intent('order')&&!/\b(track|status|existing order)\b/.test(t)) {
      const service=this.service==='security'?'cctv':this.service==='hosting'?(/\bemail|mailbox/.test(t)?'email':'hosting'):this.service||'';
      return {text:service==='hosting'||service==='email'?'Hosting and email plans, prices and availability need confirmation. Add an enquiry to your order request and our team will review your requirements.':'Choose and configure available services, add them to your basket, then review one order request. No payment or confirmed purchase is created.',links:[{label:service==='website'?'Configure Website Package':service==='email'?'Business Email Enquiry':'Order Online',url:'/order-online/'+(service?'?service='+service:'')}]};
    }
    if (/\b(order status|track my order|existing order)\b/.test(t))return {text:'Please contact our team with your order request reference. This assistant cannot verify acceptance, payment or activation.',links:[{label:'Contact our team',url:'/contact/'},{label:'Client Portal',url:'/portal/'}]};
    const faq = this.k.faq.find(f=>match(t,f.phrases));
    if (faq) return {text:faq.answer,links:[{label:'Read more',url:faq.source}],actions:faq.id==='unsupported'?[{label:'Ask the sales team',value:'Request a quotation'}]:[]};
    if (intent('company')) return {text:`${this.k.company.name}\n\n${this.k.company.about}\n\n${this.k.company.location}`,links:[{label:'About Future Creative Group',url:'/about/'}]};
    if (this.k.intents.greeting.some(p=>t===normalize(p))) return {text:'Hello! What can I help you explore today?',menu:true};
    if (this.k.intents.thanks.some(p=>t===normalize(p))) return {text:'You’re welcome. You can explore another service or request a quotation whenever you’re ready.',actions:[{label:'Request a Quotation',value:'Request a quotation'}]};
    if (detected.length > 1) return {text:'I can help with both. Which service would you like to explore first?',actions:detected.map(id=>({label:this.serviceById(id).label,value:this.serviceById(id).label}))};
    if (intent('price') || intent('recommend')) {
      if (!this.service) return {text:'Which service would you like pricing for?',menu:true};
      return this.pricing(this.service, t, intent('recommend'));
    }
    if (detected.length === 1) {
      const s = this.serviceById(this.service);
      if (this.last === s.id) return {text:`For ${s.label.toLowerCase()}, we can narrow this down to your requirements. ${s.followup}`,actions:[{label:'View packages',value:`${s.label} prices`},{label:'Request a Quotation',value:'Request a quotation'}]};
      this.last = s.id;
      return {text:s.description+'\n\n'+s.followup,links:[{label:'Explore '+s.label,url:s.url},{label:s.id==='hosting'?'Hosting & Email Enquiry':'Configure an Order Request',url:'/order-online/?service='+(s.id==='security'?'cctv':s.id)}],actions:[{label:'Packages & pricing',value:s.label+' prices'},{label:'Request a Quotation',value:'Request a quotation'}]};
    }
    if (this.service && /\b(online store|sell products|e commerce|five|5|10|15|30|small office|home|office|warehouse|users|devices|cameras|extensions|business site)\b/.test(t)) return this.pricing(this.service,t,true);
    return {text:fallback,actions:[{label:'Request a Quotation',value:'Request a quotation'},{label:'Speak to Our Team',value:'Speak to our team'}]};
  }
  pricing(id, text='', recommend=false) {
    const today = new Date().toISOString().slice(0,10);
    const service = this.serviceById(id);
    const countWords={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,sixteen:16,thirtytwo:32};
    const cameraMatch=text.match(/\b(\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|sixteen)\s+(?:cctv\s+)?cameras?\b/),count=cameraMatch?(Number(cameraMatch[1])||countWords[cameraMatch[1]]):null;
    const estimatorLinks=['website','security'].includes(id)?[{label:id==='website'?'Calculate Website Estimate':'Calculate CCTV Estimate',url:'/price-estimator/?type='+(id==='website'?'website':'cctv')+(id==='security'&&count>=1&&count<=256?'&cameras='+count:'')}]:[];
    if ((id==='website' && /\b(maintenance|monthly support)\b/.test(text)) || (id==='security' && /\balarm/.test(text))) return {text:'I don’t have a verified standalone price for that specific service. We can prepare a quotation based on your requirements.',actions:[{label:'Request a Quotation',value:'Request a quotation'}],links:[{label:'Service details',url:service.url}]};
    if (id==='voip' && /\b(fanvil|handsets?|devices?)\b/.test(text)) return {text:'Phone hardware is priced separately from calling plans. The phone catalogue lists the published device options and VAT information; the team can confirm compatibility and the total setup cost.',links:[{label:'Phone catalogue',url:'/phone-catalogue/'}],actions:[{label:'Request a Quotation',value:'Request a quotation'}]};
    const all = this.k.packages.items.filter(p=>p.service===id && p.status==='published' && p.verifiedOn <= today && p.reviewAfter >= today);
    let items = all;
    const filters = {website:[['redesign|refresh|rescue|fix','redesign'],['store|commerce|sell|products','e-commerce'],['starter|cheap|small|five|5','starter'],['corporate|business|10','business']],security:[['maintenance|repair','maintenance'],['solar|4g','solar'],['intercom','intercom'],['access|biometric|rfid','access'],['16','16ch'],['8','8ch'],['4','4ch']],it:[['30','professional'],['15','business it maintenance'],['5|small','small business'],['remote','remote']],digital:[['logo','logo'],['profile','profile'],['stationery','stationery'],['social media|marketing','marketing']],networking:[['cabling|network point','cabling'],['coverage','coverage'],['office','office']],voip:[['extension|pbx|switchboard','switchboard'],['porting','porting'],['premium','premium'],['lite','lite'],['sip','sip']]};
    const rule = (filters[id] || []).find(([pattern])=>new RegExp(`\\b(${pattern})\\b`).test(text));
    if (rule) { const subset = all.filter(p=>normalize(p.name+' '+p.id).includes(normalize(rule[1]))); if (subset.length) items=subset; }
    if (!items.length) return {text:id==='hosting'?'Current hosting and email prices are maintained by FCG Cloud. Tell us the number of sites or mailboxes and the team can confirm the right plan.':'I don’t have current verified prices for that service. The team can prepare a quotation based on your requirements.',links:[{label:id==='hosting'?'Hosting & Email Enquiry':'Service details',url:id==='hosting'?'/order-online/?service=hosting':service.url}],actions:[{label:'Request a Quotation',value:'Request a quotation'}]};
    return {text:(recommend?'These published options may suit the needs you described. The final recommendation depends on your full requirements.':'Here are the published '+service.label.toLowerCase()+' options.')+(id==='digital'?' Dedicated package pages are used; older branding lists on the site differ, so please confirm the final quote.':''),packages:items,links:estimatorLinks,actions:[{label:'Request a Quotation',value:'Request a quotation'}]};
  }
  team() { return {text:'You can reach the team on WhatsApp or through our Contact page. Please check with them for availability.',links:[{label:'Chat on WhatsApp',url:this.k.company.whatsapp},{label:'Contact page',url:this.k.company.contact},{label:'Email sales',url:'mailto:'+this.k.company.salesEmail}]}; }
}
