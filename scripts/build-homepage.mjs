import {heroImagePreloads} from './hero-slider.mjs';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {restorePerformanceSources} from './performance-assets.mjs';
import {renderNavigation} from './build-navigation.mjs';
import {renderClientExperiences} from './client-experiences.mjs';
import {loadPublicReviews} from './review-moderation.mjs';
import {renderHome2,publishedHomePackages} from './homepage2.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');
const write = async (file, content) => { await mkdir(path.dirname(path.join(root, file)), { recursive: true }); await writeFile(path.join(root, file), content, 'utf8'); };
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const services = JSON.parse(await read('src/homepage-services.json'));
const original = JSON.parse(await read('src/homepage-original-sections.json'));
const oldHead = await read('src/homepage-head.html');
const themeInit = oldHead.match(/<script>[\s\S]*?<\/script>/)[0];
const form = await read('src/quote-form.html');
const origin = 'https://www.futurecreativegroup.co.za';
const arrow = '<span aria-hidden="true">↗</span>';
const icons = {
  web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01m-2 6-3 3 3 3m8-6 3 3-3 3m-3-6-2 6"/>',
  it:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21h8m-4-5v5M7 8l2 2 4-4m3 6h2"/>',
  security:'<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
  network:'<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>',
  cloud:'<path d="M7 18a5 5 0 1 1 1-10 7 7 0 0 1 13 3 3.5 3.5 0 0 1-1 7"/><path d="M12 12v10m-3-7 3-3 3 3"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3 5.2 2 2 0 0 1 5 3h3l2 5-2 2a16 16 0 0 0 6 6l2-2 6 2.9Z"/><path d="M15 3a8 8 0 0 1 6 6m-6-2a4 4 0 0 1 2 2"/>',
  design:'<path d="m15 4 5 5M3 21l5-1L21 7a2 2 0 0 0-5-5L3 15v6Z"/><path d="m3 15 5 5"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const btn = (href, title, quiet = false) => `<a class="hp-button${quiet ? ' hp-button--quiet' : ''}" href="${esc(href)}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${title}${arrow}</a>`;
const kicker = text => `<p class="hp-kicker">${text}</p>`;
const serviceCards = (all = false) => `<div class="hp-services-grid">${services.slice(0, all ? 7 : 6).map((s, i) => `<article class="hp-service"><div class="hp-service-top"><span class="hp-icon">${icon(s.icon)}</span><span>${String(i + 1).padStart(2,'0')}</span></div><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p><a href="/services/${s.slug}/" class="hp-learn">Learn More ${arrow}<span class="hp-sr-only"> about ${esc(s.title)}</span></a></article>`).join('')}</div>`;

const header = await renderNavigation({root});
let footer = await read('src/site-footer.html');
footer = footer.replace('href="/#services"','href="/services/"').replace('href="/packages.html">Packages','href="/pricing/">Pricing');
if (!footer.includes('href="/about/"')) footer = footer.replace('<a href="/contact/">Contact</a>', '<a href="/about/">About Us</a><a href="/faq/">FAQs</a><a href="/phone-catalogue/">Phone Catalogue</a><a href="/contact/">Contact</a>');
await write('src/site-footer.html', footer);
const css = `<link rel="stylesheet" href="/assets/package-pages.css"><link rel="stylesheet" href="/assets/site-polish.css?v=20260722-footer-final"><link rel="stylesheet" href="/assets/theme.css?v=20260827-p0"><link rel="stylesheet" href="/assets/portfolio-fonts.css?v=20261015-1"><link rel="stylesheet" href="/assets/navigation.css?v=20261015-2"><link rel="stylesheet" href="/assets/homepage.css?v=20261015-2">`;
const commonScripts = `<script src="/assets/package-pages.js?v=20260702" defer></script><script src="/assets/site-polish.js?v=20261020-managed1" defer></script><script src="/assets/site-navigation.js?v=20261015-2" defer></script>`;
// Build the complete homepage cascade for the shared performance optimizer.
const homeStyles = ['package-pages.css','site-polish.css','theme.css','portfolio-fonts.css','portfolio.css','homepage2.css','hero-machine.css','homepage-nexus.css','homepage-flagship-20261102.css'];
await write('assets/homepage-bundle.css', (await Promise.all(homeStyles.map(async file => `/* Source: ${file} */\n` + (await read('assets/'+file)).replace(/^[ \t]+|[ \t]+$/gm,'')))).join('\n'));
const homeCss = '<link rel="stylesheet" href="/assets/homepage-bundle.css?v=20261022-home2"><link rel="stylesheet" href="/assets/navigation.css?v=20261020-polish1">' + ['archivo-500-800','manrope-400-800'].map(font => `<link rel="preload" href="/assets/projects/fonts/${font}.woff2" as="font" type="font/woff2" crossorigin>`).join('');
const packages = [
  {title:'Starter Website Package',price:'From R2,999',term:'once-off',label:'Establish your presence',url:'/packages/website-design.html',benefits:['Up to 5 custom pages','Mobile-responsive design','Basic SEO setup','Contact form integration']},
  {title:'4CH Starter CCTV Package',price:'From R4,999',term:'once-off',label:'Protect your premises',url:'/packages/cctv-packages.html',benefits:['4 Channel DVR/NVR system','Up to 4 CCTV cameras','Mobile phone remote viewing setup','Standard cabling and installation']},
  {title:'Small Business IT Care',price:'From R1,499',term:'per month',label:'Support your team',url:'/packages/it-support.html',benefits:['Support for up to 5 computers/devices','Remote support','Monthly device health checks','Priority support during business hours']}
];
// Fail the build if a highlighted price or benefit no longer matches its existing package source.
for (const p of packages) { const source = await read(p.url.slice(1)); for (const text of [p.title,p.price,...p.benefits]) if (!source.includes(text)) throw new Error(`Package verification failed: ${text}`); }
await write('src/homepage-featured-packages.json', JSON.stringify(packages,null,2)+'\n');
const packageCards = `<div class="hp-packages">${packages.map(p => `<article class="hp-package"><p class="hp-package-label">${p.label}</p><h3>${p.title}</h3><p class="hp-price">${p.price}<span>${p.term}</span></p><ul>${p.benefits.map(x=>`<li>${x}</li>`).join('')}</ul>${btn(p.url,'View Package',true)}</article>`).join('')}</div>`;
let existingHome = await read('index.html');
const portfolio = existingHome.match(/<!-- PORTFOLIO:START -->[\s\S]*?<!-- PORTFOLIO:END -->/)?.[0]?.replace(/<!-- REVIEWS_HOME:START -->[\s\S]*?<!-- REVIEWS_HOME:END -->/,'');
if (!portfolio) throw new Error('Existing generated portfolio region missing');
const selectedPackages=publishedHomePackages(JSON.parse(await read('chatbot/knowledge/packages.json')));
const homeContent=renderHome2({services,packages:selectedPackages,form,portfolio,experiences:renderClientExperiences(await loadPublicReviews({root}),{home:true})});
const home = `<!DOCTYPE html><html lang="en-ZA" class="no-js"><head>${oldHead}\n${homeCss}</head><body class="hp-home hp-nexus" id="top"><a class="hp-skip" href="#main">Skip to content</a>${header}<main id="main" class="hp2" data-homepage-version="2">${homeContent}</main>${footer}${commonScripts}<script src="/assets/enquiry.js?v=20261020-managed1" defer></script><script src="/assets/homepage.js?v=20261102-flagship1" defer></script><script src="/assets/hero-slider.js?v=20261027-motion1" defer></script><script src="/assets/portfolio.js?v=20261027-motion1" defer></script></body></html>`;
await write('index.html',home);

const moves = {
  'trust-title':'/about/#trust-title', 'trust-band':'/about/#trust-title', 'fcg-cloud-services':'/services/cloud-hosting/#fcg-cloud-services',
  nationwide:'/about/coverage/#nationwide', ceo:'/about/#ceo', industries:'/about/#industries', technologies:'/about/#technologies', partners:'/about/#partners',
  'web-packages':'/services/website-development/#web-packages','corporate-design':'/services/branding-digital/#corporate-design', voip:'/services/voip/#voip',bundle:'/pricing/#bundle',
  'client-portal':'/about/#client-portal',testimonials:'/about/#testimonials',goals:'/about/#goals',faq:'/faq/#faq', 'final-cta':'/#contact','footer-technology-cta-title':'/#contact'
};
// Keep bookmarks to nested controls and the two projects moved off the homepage useful too.
for (const [section, markup] of Object.entries(original)) {
  for (const match of markup.matchAll(/\bid="([^"]+)"/g)) {
    const id = match[1];
    if (home.includes(`id="${id}"`) || moves[id]) continue;
    if (moves[section]) moves[id] = moves[section].split('#')[0] + '#' + id;
    else if (section === 'projects' && id.startsWith('card-')) moves[id] = `/projects/${id.slice(5)}/#main`;
  }
}
await write('assets/homepage.js', `(() => {\n  const moved = ${JSON.stringify(moves,null,2)};\n  function routeFragment() {\n    const destination = moved[location.hash.slice(1)];\n    if (destination) location.replace(destination);\n  }\n  routeFragment();\n  window.addEventListener('hashchange', routeFragment);\n})();\n` + await read('src/homepage-motion-loader.js') + '\n' + await read('src/hero-machine-loader.js') + '\n' + await read('src/homepage-nexus.js'));
await write('assets/homepage-fragments.json',JSON.stringify(moves,null,2)+'\n');
await write('src/homepage-content-map.json',JSON.stringify(moves,null,2)+'\n');
function relocated(content, ownIds = []) {
  const ids = [...content.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]).concat(ownIds);
  return content.replace(/href="#([^"]+)"/g, (m,id) => `href="${ids.includes(id) ? '#'+id : moves[id] || '/#'+id}"`).replace(/(?:src|href)="(?!https?:|\/|#|mailto:|tel:|data:)([^"]+)"/g,(m,value)=>m.replace(value,'/'+value));
}
const simpleHero = (title, description, crumb) => `<section class="hp-inner-hero"><div class="hp-container"><nav class="hp-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">${esc(crumb || title)}</span></nav>${kicker('Future Creative Group')}<h1>${esc(title)}</h1><p>${esc(description)}</p><div class="hp-actions">${btn('/#quote-form','Get a Quotation')}${btn('/services/','Explore Services',true)}</div></div></section>`;
const links = items => `<div class="hp-route-links">${items.map(([name,url])=>btn(url,esc(name),true)).join('')}</div>`;
const innerPages=[];
async function dedicated({url,title,description,content,legacy=false,faq=false}) {
  const graph=[{'@type':'WebPage',name:title,url:origin+url,description},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:title,item:origin+url}]}];
  if(faq) { const snapshot=await read('src/homepage-original-sections.json'); const matches=[...original.faq.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)]; if(matches.length)graph.push({'@type':'FAQPage',mainEntity:matches.map(m=>({'@type':'Question',name:m[1].replace(/<[^>]*>/g,''),acceptedAnswer:{'@type':'Answer',text:m[2].replace(/<[^>]*>/g,'')}}))}); }
  const html=`<!DOCTYPE html><html lang="en-ZA" class="no-js"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">${themeInit}<title>${esc(title)} | Future Creative Group</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${origin}${url}"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:title" content="${esc(title)} | Future Creative Group"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${url}"><meta property="og:type" content="website"><meta property="og:image" content="${origin}/logo.png"><meta name="twitter:card" content="summary"><link rel="icon" href="/favicon.ico">${legacy?'<link rel="stylesheet" href="/assets/service-details.css?v=20261015-2">':''}${css}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script></head><body class="hp-inner${legacy?' hp-detail-page':''}" id="top"><a class="hp-skip" href="#main">Skip to content</a>${header}<main id="main">${content}</main>${footer}${legacy?'<script src="/assets/service-details.js?v=20261015-2" defer></script><script src="/assets/site-polish.js?v=20261020-managed1" defer></script><script src="/assets/site-navigation.js?v=20261015-2" defer></script>':commonScripts}<script src="/assets/enquiry.js?v=20261020-managed1" defer></script></body></html>`;
  await write(url.slice(1)+'index.html',html);innerPages.push(url);
}
const svcMatches = [...original.services.matchAll(/<div class="svc rv[^>]*>[\s\S]*?<\/a><\/div>/g)].map(m=>m[0]);
for(const s of services) {
  const copied=svcMatches.filter(card=>s.sourceTitles.some(t=>card.includes(`<h3>${t}</h3>`)));
  const originalCards=copied.length?`<section class="hp-service-overview"><div class="hp-container"><h2>What we can help with</h2><div class="svc-grid">${copied.join('')}</div></div></section>`:'';
  const details=s.sections.map(id=>original[id]).join('\n');
  const content=simpleHero(s.title,s.intro,'Services / '+s.short)+`<div class="hp-container hp-detail-links">${links(s.links)}</div>`+relocated(originalCards+details);
  await dedicated({url:`/services/${s.slug}/`,title:s.title,description:s.description,content,legacy:true});
}
const workspaceConfig=JSON.parse(await read('src/smart-workspace-zones.json'));
const workspaceServiceBySlug=new Map(services.map(service=>[service.slug,service]));
const workspaceFallback=workspaceConfig.zones.map(zone=>`<details><summary>${esc(zone.title)}</summary><p>${esc(zone.topics.join(' ? '))}</p><ul>${zone.serviceSlugs.map(slug=>`<li><a href="/services/${esc(slug)}/">${esc(workspaceServiceBySlug.get(slug).title)}</a></li>`).join('')}</ul></details>`).join('');
await dedicated({url:'/smart-workspace/',title:'Smart Workspace 360?',description:'Explore an illustrative connected workplace and the technology services that support it.',content:`<link rel="stylesheet" href="/assets/smart-workspace-floorplan.css"><section class="hp-inner-hero"><div class="hp-container"><p class="hp-kicker">Future Creative Group / Connected workplace</p><h1>One business.<br>Every technology.<br>Seamlessly connected.</h1><p>Explore how IT infrastructure, security, connectivity, cloud solutions and business technology connect in an illustrative workplace.</p><div class="hp-actions"><a class="hp-button" href="#workspace-explore">Explore the workspace</a><a class="hp-button hp-button--quiet" href="/book-consultation/">Request a consultation</a></div></div></section><section id="workspace-explore" class="workspace-experience hp-container"><h2>Explore the technology behind a connected business.</h2><p>This interactive schematic illustrates possible workplace technology. Service availability and project scope are confirmed in your quotation.</p><div class="workspace-visual"><div class="workspace-stage" data-workspace-stage hidden></div><div class="workspace-stage-controls"><button type="button" data-workspace-open>Open illustrative 3D view</button><button type="button" data-workspace-zoom-in hidden>Zoom in</button><button type="button" data-workspace-zoom-out hidden>Zoom out</button><button type="button" data-workspace-reset hidden>Reset 3D view</button><button type="button" data-workspace-tour hidden>Start guided tour</button><button type="button" data-workspace-previous hidden>Previous room</button><button type="button" data-workspace-next hidden>Next room</button><button type="button" data-workspace-tour-exit hidden>Exit tour</button><button type="button" data-workspace-fullscreen hidden>Fullscreen</button><button type="button" data-workspace-close hidden>Exit 3D view</button></div><p role="status" data-workspace-status>Choose a room below, or open the optional 3D schematic.</p></div><div data-workspace-plan><h2>Workspace areas</h2>${workspaceFallback}</div></section><script type="module" src="/assets/smart-workspace-page.js"></script>`});
await dedicated({url:'/services/',title:'Technology Services for Your Business',description:'Explore Future Creative Group’s IT, security, networking, cloud, communications, website design and digital services.',content:simpleHero('Connected services. One technology partner.','Explore the services that support your people, premises and online presence.','Services')+`<section class="hp-core"><div class="hp-container">${serviceCards(true)}${links([['All packages & pricing','/pricing/'],['Phone catalogue','/phone-catalogue/'],['Nationwide coverage','/about/coverage/']])}</div></section>`});
await dedicated({url:'/pricing/',title:'Packages & Pricing',description:'Compare existing website, CCTV, IT support and business technology packages from Future Creative Group. Request a tailored quotation.',content:simpleHero('A clear starting point for your next project.','Browse selected packages, explore the complete price lists or discuss a tailored business solution.','Pricing')+`<section class="hp-pricing"><div class="hp-container"><h2>Selected packages</h2>${packageCards}${links([['All detailed packages & comparisons','/packages.html'],...services.map(s=>[s.short,`/services/${s.slug}/`]),['Phone catalogue','/phone-catalogue/']])}</div></section>`+relocated(original.bundle),legacy:true});
const aboutIds=['trust-band','about','ceo','why-choose','process','industries','technologies','partners','testimonials','goals','client-portal'];
const approvedExperiences=await loadPublicReviews({root});
const aboutContent=aboutIds.map(id=>id==='testimonials'?renderClientExperiences(approvedExperiences):original[id]).join('\n');
await dedicated({url:'/about/',title:'About Future Creative Group',description:'Meet Future Creative Group, a Tembisa-based IT, security and digital solutions company supporting businesses across South Africa.',content:simpleHero('Your technology partner, from idea to delivery.','Learn about our company, experience, services and commitment to supporting South African businesses.','About')+`<div class="hp-container hp-detail-links">${links([['Service areas','/about/coverage/'],['Frequently asked questions','/faq/'],['Company profile PDF','/Future_Creative_Group_Company_Profile.pdf']])}</div>`+relocated(aboutContent),legacy:true});
await dedicated({url:'/about/coverage/',title:'Nationwide Service Coverage',description:'Explore Future Creative Group’s service coverage across South Africa. Selected on-site and remote services depend on project scope and location.',content:simpleHero('Local understanding. Nationwide reach.','Our head office is in Tembisa, Gauteng. Explore our service areas and discuss the support available for your location.','About / Coverage')+relocated(original.nationwide),legacy:true});
await dedicated({url:'/faq/',title:'Frequently Asked Questions',description:'Answers to common questions about Future Creative Group’s IT, security, networking, VoIP, websites and nationwide service availability.',content:simpleHero('Useful answers, before we get started.','Explore common questions about our services and how to work with our team.','FAQs')+relocated(original.faq),legacy:true,faq:true});

// Update only the shared navigation in existing public pages. Keep their business content and scripts.
async function htmlFiles(folder) { let files=[]; for(const entry of await readdir(path.join(root,folder),{withFileTypes:true})){if(['src','fcgportal','portal','auth','.vscode','public','node_modules'].includes(entry.name))continue;const name=path.posix.join(folder,entry.name);if(entry.isDirectory())files.push(...await htmlFiles(name));else if(entry.name.endsWith('.html'))files.push(name);} return files; }
function headerBounds(html) {
  if(html.includes('<!-- SITE_HEADER:START -->'))return [html.indexOf('<!-- SITE_HEADER:START -->'),html.indexOf('<!-- SITE_HEADER:END -->')+'<!-- SITE_HEADER:END -->'.length];
  const start=html.indexOf('<nav id="nav">');const drawer=html.indexOf('<div id="drawer">',start);if(start<0||drawer<0)return null;
  let depth=0;for(const m of html.slice(drawer).matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return [start,drawer+m.index+m[0].length];}throw new Error('Unclosed drawer');
}
for(const file of await htmlFiles('')) {
  if(file==='index.html'||innerPages.includes('/'+file.replace(/index.html$/,'')))continue;
  let html=await read(file);const bounds=headerBounds(html);if(!bounds)continue;
  html=html.slice(0,bounds[0])+header+html.slice(bounds[1]);
  if(!restorePerformanceSources(html).includes('/assets/navigation.css'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/navigation.css?v=20261015-2">\n</head>');
  if(!html.includes('/assets/site-navigation.js'))html=html.replace('</body>','<script src="/assets/site-navigation.js?v=20261015-2" defer></script>\n</body>');
  await write(file,html);
}
let sitemap=await read('sitemap.xml');for(const url of innerPages)if(!sitemap.includes(`<loc>${origin}${url}</loc>`))sitemap=sitemap.replace('</urlset>',`  <url><loc>${origin}${url}</loc><lastmod>2026-10-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>\n</urlset>`);await write('sitemap.xml',sitemap);
await write('src/homepage-generated-routes.json',JSON.stringify(innerPages,null,2)+'\n');
console.log(`Generated eight-section homepage, ${innerPages.length} detail/index pages and shared navigation.`);

// Reapply consultation page and public booking links after regeneration.
await import('./build-booking.mjs');
