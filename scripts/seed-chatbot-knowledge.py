"""One-time, local-source seed. Never run over maintained knowledge without review.
Package article markup was compared with the official live pages on 2026-10-15.
This script is deliberately not part of the website build or runtime.
"""
from pathlib import Path
import json, re, html

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / 'chatbot' / 'knowledge'
if DEST.exists():
    raise SystemExit('Knowledge already exists; edit the JSON files directly.')
DEST.mkdir(parents=True)

def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', s))).strip()

def save(name, data):
    (DEST / (name + '.json')).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

save('company', {
 'name':'Future Creative Group (Pty) Ltd', 'assistant':'FCG Virtual Assistant',
 'subtitle':'Your IT, Security & Digital Solutions Advisor',
 'website':'https://futurecreativegroup.co.za/', 'salesEmail':'sales@futurecreativegroup.co.za',
 'phone':'011 568 0279', 'whatsapp':'https://wa.me/27638095519',
 'logo':'/assets/fcg-logo-trimmed.webp', 'contact':'/contact/', 'privacy':'/privacy/',
 'about':'Established in 2022, Future Creative Group provides IT, security, communication and digital solutions. FCG Cloud is its hosting, email and domain division.',
 'location':'Based in Tembisa, Gauteng. Selected on-site and remote services across all nine South African provinces, subject to project scope and location.',
 'hours':'General contact hours published in the site footer: Monday–Friday, 08:00–17:00. The computer repair page lists Monday–Saturday, 09:00–19:00; please confirm repair availability with the team.',
 'registration':'2022/422933/07',
 'credentials':'The company website states B-BBEE Level 1 contributor. Ask the team for current supporting documents.',
 'mission':'To empower customers with solutions that meet immediate needs and support a more secure and connected future.',
 'vision':None,
 'process':'Consultation and assessment, proposal and planning, installation or development, review, launch and handover. Scope, timelines and included support are confirmed in your quotation.',
 'sources':['/about/','/about/coverage/','/contact/','/services/it-support/'], 'reviewedOn':'2026-10-15'
})

definitions = [
 ('website','Website Development','website-development','Business and corporate websites explain your services and generate enquiries. E-commerce websites add products, checkout and order management. FCG also offers redesign, rescue work, responsive design, SEO setup and custom features. Domains, hosting, email and ongoing maintenance can be scoped with your quote.','What type of website do you need: a business site, an online store or a redesign?', ['website-design','website-redesign']),
 ('security','CCTV & Security','security','CCTV installation and maintenance, DVR/NVR systems, remote viewing, alarms, access control and intercoms. Published options include 4, 8, 16 and 32-channel systems and a Hikvision 4MP solar 4G camera. Equipment, cabling and installation scope depend on the site assessment.','Is this for a home, office or larger property, and roughly how many cameras or entrances?', ['cctv-packages','access-control-intercom']),
 ('it','IT Support','it-support','Desktop and laptop troubleshooting, diagnostics, computer repairs, software installation, email support, printers, hardware configuration and business IT maintenance. Larger support scopes include server, backup, security and infrastructure guidance. Support contracts range from small teams to multi-site businesses.','How many devices need support, and what problem are you experiencing?', ['it-support']),
 ('networking','Wi-Fi & Networking','networking','Wi-Fi installation, LAN and structured cabling, routers, switches, wireless access points, rack setup and network monitoring. Office network and multi-area coverage packages include assessment, configuration and handover. Equipment is selected and quoted for the site.','What type of property is it, how many users need access, and where is coverage weak?', ['networking-wifi']),
 ('hosting','Hosting & Business Email','cloud-hosting','FCG Cloud provides website hosting, domain registration, DNS, SSL and professional domain-based business email. Email setup, migration requirements, renewals and ongoing maintenance can be discussed with the team. Current hosting and email prices are maintained on FCG Cloud.','Do you need website hosting, email accounts, a domain or help with an existing service?', ['website-hosting','email-hosting']),
 ('voip','VoIP Solutions','voip','Business landlines, usage-based or unlimited VoIP lines, SIP trunks and hosted switchboards. Cloud PBX supports extensions, call routing, IVR, ring groups and queues. Phones, internet, on-site installation and call recording are quoted separately.','How many telephone users or extensions do you need, and do you want to keep an existing number?', ['voip-packages','fanvil-voip-devices']),
 ('digital','Digital Marketing','branding-digital','Logo and graphic design, corporate branding, company profiles, promotional designs, business stationery, social media, SEO, PPC, email and content marketing. Software development and business systems are also listed under IT services; custom scope needs a quotation.','Do you need a brand identity, design materials or ongoing marketing support?', ['digital-marketing','graphic-design'])
]
services=[]
for id,label,slug,description,followup,packages in definitions:
 services.append(dict(id=id,label=label,url='/services/'+slug+'/',description=description,followup=followup,packagePages=packages,source='/services/'+slug+'/',reviewedOn='2026-10-15'))
save('services',services)

packages=[]
for svc in services:
 for slug in svc['packagePages']:
  source='/packages/'+slug+'.html'; raw=(ROOT/source.lstrip('/')).read_text(encoding='utf-8')
  for i,article in enumerate(re.findall(r'<article\b.*?</article>',raw,re.S)):
   price=re.search(r'<div class="price">(.*?)</div>',article,re.S)
   heading=re.search(r'<h3[^>]*>(.*?)</h3>',article,re.S) or re.search(r'<strong>(.*?)</strong>',article,re.S)
   if not price or not heading: continue
   description=re.search(r'<p[^>]*>(.*?)</p>',article,re.S)
   best=re.search(r'<div class="best-for">(.*?)</div>',article,re.S)
   terms='Published starting prices; final scope and any extras are confirmed in a written quotation. VAT treatment must be confirmed where not stated.'
   if svc['id']=='voip': terms='Prices exclude VAT unless explicitly stated. Fair usage applies to unlimited plans. Hardware, internet, on-site installation, recording, extra numbers and custom setup are quoted separately. Cloud PBX requires a separately charged SIP trunk.'
   if slug=='digital-marketing': terms+=' Advertising spend, photography, video production and third-party fees are quoted separately.'
   if slug=='website-design': terms+=' Domain registration, premium plugins, copywriting, extra product uploads, advanced SEO, advertising and third-party subscriptions are quoted separately. Hosting is free for the first month only; confirm renewal fees.'
   packages.append(dict(id=slug+'-'+str(i),service=svc['id'],name=text(heading[1]),price=text(price[1]),description=text(description[1]) if description else '',includes=[text(x) for x in re.findall(r'<li[^>]*>(.*?)</li>',article,re.S)],bestFor=text(best[1]) if best else '',terms=terms,source=source,verifiedOn='2026-10-15',reviewAfter='2027-01-15',status='published'))
branding=(ROOT/'services/branding-digital/index.html').read_text(encoding='utf8')
for i,card in enumerate(re.split(r'<div class="pkg-card[^\"]*">',branding)[1:]):
 name=re.search(r'<div class="pkg-name">(.*?)</div>',card,re.S)
 price=re.search(r'<span class="pkg-price">(.*?)</span>',card,re.S)
 if not name or not price: continue
 tagline=re.search(r'<div class="pkg-tagline">(.*?)</div>',card,re.S)
 packages.append(dict(id='corporate-branding-'+str(i),service='digital',name=text(name[1]),price='From '+text(price[1])+' once-off',description=text(tagline[1]) if tagline else '',includes=[text(x) for x in re.findall(r'<div class="pkg-feat">(.*?)</div>',card,re.S)],bestFor='',terms='Published corporate branding bundle. Confirm the exact scope in writing; these bundles differ from the dedicated graphic design packages. VAT and payment terms must be confirmed.',source='/services/branding-digital/',verifiedOn='2026-10-15',reviewAfter='2027-01-15',status='published'))
save('packages',{'policy':'Dedicated package pages are the primary sources. Branding prices differ from the older service-page list; confirm the final quote. Prices past reviewAfter are withheld until reviewed.','items':packages})
data=json.loads((ROOT/'src/projects.json').read_text(encoding='utf8'))['projects']
save('projects',[dict(id=p['id'],name=p['client'],category=p['industry'],description=p['description'],services=p['servicesDelivered'],url=p['websiteUrl'],page='/projects/'+p['slug']+'/',source='src/projects.json',note='Archived project; live site availability is not guaranteed.' if p['id']=='sk-view-supplier' else '',reviewedOn='2026-10-15') for p in data])

faq=[
 ('coverage',['where are you','location','areas','province','gauteng','tembisa','johannesburg','durban','cape town','limpopo'],'Based in Tembisa, Gauteng, with selected on-site and remote services across all nine provinces. Availability depends on your project and location.','/about/coverage/'),
 ('hours',['opening hours','business hours','open today','open saturday','hours','weekend'],'General contact hours: Monday–Friday 08:00–17:00. Computer repair hours are separately listed as Monday–Saturday 09:00–19:00. Please confirm availability with the team.','/contact/'),
 ('timeline',['how long','timeline','delivery time','turnaround'],'Website timelines depend on scope, content readiness, review rounds and integrations. Your quotation confirms the delivery schedule; installation dates depend on assessment and availability.','/packages/website-design.html'),
 ('payment',['payment terms','deposit','pay upfront','instalment','installment'],'Scope, payment terms and included services are confirmed in your written quotation. I do not have a verified general deposit percentage or instalment policy.','/service-terms/'),
 ('mobile',['mobile friendly','responsive','work on mobile'],'Website packages include mobile-responsive design for desktop, tablet and phone visitors.','/packages/website-design.html'),
 ('content',['provide content','copywriting','write content'],'You can provide website content; copywriting and content structure support can be quoted separately.','/packages/website-design.html'),
 ('recording',['call recording','record calls'],'Call recording is quoted separately according to the VoIP setup.','/packages/voip-packages.html'),
 ('unsupported',['electric fencing','gate motor','point to point','fibre installation','fiber installation','mobile app development','android app','ios app'],'I do not have enough verified information about that specific service. The team can confirm availability and scope in a quotation.','/contact/'),
 ('credentials',['registration','registered','bbbee','b bee','credentials'],'Registration number: 2022/422933/07. The company website states B-BBEE Level 1 contributor; request current supporting documents from the team.','/about/'),
 ('mission',['mission','vision'],'Our published mission is to empower customers with solutions that meet immediate needs and support a more secure and connected future. A separate approved vision statement is not available in this knowledge base.','/about/'),
 ('process',['how do you work','process','before work','how to get started'],'We assess requirements and provide a quotation before work begins. The process covers consultation, proposal and planning, delivery, review and handover.','/faq/'),
 ('warranty',['warranty','guarantee','returns'],'Warranty and after-sales support depend on the supplied products, supplier terms and agreed work. Please review the warranty page or ask the team about your specific item.','/warranty-returns/'),
 ('privacy',['privacy','store my data','password','popia'],'Please do not share passwords or payment details. This chat stays in memory in this tab. Only a quotation you review and confirm is sent to sales; you are not added to a marketing list.','/privacy/')
]
save('faq',[dict(id=i,phrases=p,answer=a,source=s) for i,p,a,s in faq])
save('synonyms',{
 'website':['website','websites','sites','web site','site','web design','web development','online store','ecommerce','e commerce','redesign','booking system'],
 'security':['cctv','security','camera','cameras','surveillance','alarm','alarms','nvr','dvr','hikvision','dahua','intercom','access control','biometric','rfid'],
 'it':['it support','computer','computers','laptop','laptops','pc repair','printer','software','server','hardware','microsoft 365','outlook','tech support'],
 'networking':['wifi','wi fi','wi-fi','network','networking','internet','router','switch','cabling','lan','access point','rack','connectivity','wireless'],
 'hosting':['hosting','host','cloud','domain','domains','email','business email','mailbox','dns','ssl','migration','renewal'],
 'voip':['voip','phone system','telephone','landline','extension','extensions','pbx','sip','switchboard','call routing','fanvil','business calling'],
 'digital':['marketing','brand','branding','logo','graphic','design materials','social media','facebook','instagram','flyer','seo','ppc','company profile']
})
save('intents',{
 'quote':['quote','quotation','estimate','enquiry','enquire','get a proposal'],
 'price':['price','pricing','cost','how much','package','packages','rate','rates','monthly','budget','cheapest'],
 'team':['speak to','human','contact','whatsapp','call you','sales team','talk to'],
 'projects':['portfolio','projects','previous work','examples','showcase','past work'],
 'company':['about you','your company','who are you','company background','about fcg'],
 'greeting':['hi','hello','hey','good morning','good afternoon'],
 'thanks':['thanks','thank you','thankyou'],
 'recommend':['recommend','best for','suitable','suggest','which package']
})
save('languages',{'en':{'label':'English','enabled':True},'zu':{'label':'isiZulu','enabled':False,'notice':'Approved isiZulu response templates are not available yet. I will use English; you can request isiZulu contact from the team.'},'nso':{'label':'Sepedi','enabled':False,'notice':'Approved Sepedi response templates are not available yet. I will use English; you can request Sepedi contact from the team.'}})
print('Created knowledge:',len(services),'services,',len(packages),'packages,',len(data),'projects')
