import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {buildLogoVariants} from './build-logo-variants.mjs';
import {restorePerformanceSources} from './performance-assets.mjs';

const defaultRoot=path.resolve(import.meta.dirname,'..');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shapes={
 website:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-11 4-3 3 3 3m4-6 3 3-3 3"/>',
 support:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21h8m-4-5v5M7 8l2 2 4-4m3 6h2"/>',
 security:'<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
 network:'<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>',
 cloud:'<path d="M7 18a5 5 0 1 1 1-10 7 7 0 0 1 13 3 3.5 3.5 0 0 1-1 7"/><path d="M12 12v10m-3-7 3-3 3 3"/>',
 phone:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M9 5h6m-4 14h2"/>',
 design:'<path d="m15 4 5 5M3 21l5-1L21 7a2 2 0 0 0-5-5L3 15v6Z"/><path d="m3 15 5 5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 calculator:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"/>',
 basket:'<path d="M3 4h2l3 12h11l2-9H6m2 13h1m8 0h1"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 5 3 3 5-5"/>',
 headset:'<path d="M4 14v-3a8 8 0 0 1 16 0v3M4 13H2v7h5v-7H4Zm16 0h2v7h-5v-7h3Zm0 7c0 2-4 2-7 2"/>',
 company:'<path d="M4 22V3h12v19m0-12h4v12M8 7h4M8 11h4m-4 4h4m-4 7v-3h4v3"/>',
 review:'<path d="M21 14a3 3 0 0 1-3 3H9l-6 4V5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9Z"/><path d="M7 7h10M7 11h7"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
export async function renderNavigation({root=defaultRoot}={}){
 await buildLogoVariants({root});
 const config=JSON.parse(await readFile(path.join(root,'src/site-navigation.json'),'utf8'));
 for(const key of ['services','tools','about']){
  if(!Array.isArray(config[key])||new Set(config[key].map(i=>i.href)).size!==config[key].length)throw Error('Invalid navigation group '+key);
  for(const i of config[key])if(!/^\/(?!\/)/.test(i.href)||!i.label||!i.description||!shapes[i.icon])throw Error('Invalid navigation item');
 }
 const itemArrow='<svg class="fcg-nav-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
 const panelNotes={services:'IT, security & digital',tools:'Plan, order & connect',about:'Company & client experiences'};
 const links=items=>items.map(i=>`<li><a href="${esc(i.href)}"><span class="fcg-nav-icon">${icon(i.icon)}</span><span><span class="fcg-nav-title">${esc(i.label)}</span><span class="fcg-nav-description">${esc(i.description)}</span></span>${itemArrow}</a></li>`).join('');
 const serviceFeature=`<a class="fcg-nav-feature" href="/services/website-development/"><span class="fcg-nav-feature-eyebrow">Featured capability</span><span class="fcg-nav-feature-art" aria-hidden="true">${icon('website')}</span><strong>Build your digital foundation.</strong><span class="fcg-nav-feature-copy">Websites, ecommerce and redesign shaped around your business goals.</span><span class="fcg-nav-feature-action">Explore website services ${itemArrow}</span></a>`;
 const toolsFooter=`<div class="fcg-nav-panel-foot"><span>Not sure where to begin?</span><a href="/book-consultation/">Book a consultation ${itemArrow}</a></div>`;
 const group=(key,label,landing='')=>`<li class="fcg-nav-group" data-nav-group="${key}"><div class="fcg-nav-heading">${landing?`<a href="${landing}">${esc(label)}</a>`:''}<button type="button" class="fcg-nav-toggle${landing?' fcg-nav-toggle--icon':''}" aria-label="${landing?'Toggle '+esc(label)+' navigation':esc(label)}" aria-expanded="false" aria-controls="nav-${key}" disabled>${landing?'':esc(label)}${chevron}</button></div><div id="nav-${key}" class="fcg-nav-panel fcg-nav-panel--${key}" role="group" aria-labelledby="nav-${key}-title" hidden><div class="fcg-nav-panel-head"><p id="nav-${key}-title" class="fcg-nav-panel-title">${esc(label)}</p><span class="fcg-nav-panel-note">${esc(panelNotes[key])}</span></div><div class="fcg-nav-panel-content"><ul class="fcg-nav-panel-links">${links(config[key])}</ul>${key==='services'?serviceFeature:''}</div>${key==='tools'?toolsFooter:''}</div></li>`;
 const mobileGroup=(key,label)=>`<li class="fcg-drawer-group"><button type="button" class="fcg-drawer-toggle" aria-expanded="false" aria-controls="drawer-${key}" disabled>${esc(label)}${chevron}</button><ul id="drawer-${key}" class="fcg-drawer-links" aria-label="${esc(label)}" hidden>${links(config[key])}</ul></li>`;
 const plain=(href,label,cls='')=>`<li><a${cls?` class="${cls}"`:''} href="${href}">${label}</a></li>`;
 const all=[{href:'/',label:'Home'},...config.services,...config.tools,...config.about,{href:'/projects/',label:'Projects'},{href:'/pricing/',label:'Pricing'},{href:'/contact/',label:'Contact'},{href:'/portal/',label:'Client Portal'},{href:'/#quote-form',label:'Get a Quotation'}];
 const fallback=[...new Map(all.map(i=>[i.href,i])).values()];
 const header=`<!-- SITE_HEADER:START -->
<nav id="nav" data-fcg-navigation aria-label="Main navigation"><div class="fcg-header-inner"><a href="/" class="nav-logo" aria-label="Future Creative Group home"><img class="fcg-logo-original" src="/assets/fcg-logo-trimmed.webp" alt="Future Creative Group" width="478" height="237" decoding="async"><img class="fcg-logo-light" src="/assets/fcg-logo-light.svg" alt="" aria-hidden="true" width="478" height="237" decoding="async"></a><ul class="nav-links">${plain('/','Home')}${group('services','Services','/services/')}${group('tools','Solutions & Tools')}${plain('/projects/','Projects')}${plain('/pricing/','Pricing')}${group('about','About','/about/')}${plain('/contact/','Contact')}${plain('/portal/','Client Portal')}</ul><div class="nav-right"><button type="button" id="theme-toggle" aria-label="Toggle theme"><svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></svg></button><a class="btn btn-fill" href="/#quote-form" aria-label="Get a Quotation"><span class="fcg-quote-long">Get a Quotation</span><span class="fcg-quote-short" aria-hidden="true">Quote</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg></a></div><button type="button" class="hbg" id="hbg" aria-label="Open navigation menu" aria-controls="drawer" aria-expanded="false" disabled><span></span><span></span><span></span></button></div></nav>
<nav id="drawer" data-fcg-drawer aria-label="Mobile navigation" hidden inert><ul>${plain('/','Home')}${mobileGroup('services','Services')}${mobileGroup('tools','Solutions & Tools')}${plain('/projects/','Projects')}${plain('/pricing/','Pricing')}${mobileGroup('about','About')}${plain('/contact/','Contact')}${plain('/portal/','Client Portal','d-portal')}${plain('/#quote-form','Get a Quotation','d-cta')}</ul></nav>
<noscript><nav class="fcg-nav-fallback" aria-label="Navigation without JavaScript"><p>Explore Future Creative Group</p><ul>${fallback.map(i=>plain(esc(i.href),esc(i.label))).join('')}</ul></nav></noscript>
<!-- SITE_HEADER:END -->`;
 await writeFile(path.join(root,'src/site-header.html'),header);return header;
}
export async function applyNavigation({root=defaultRoot}={}){
 const header=await renderNavigation({root}),pages=JSON.parse(await readFile(path.join(root,'src/seo-pages.json'),'utf8'));
 let applied=0;
 for(const p of Object.values(pages)){
  if(/^(?:portal|fcgportal|auth|src|private)\//.test(p.file))throw Error('Protected page in public navigation build');
  let html=restorePerformanceSources(await readFile(path.join(root,p.file),'utf8'));
  if(!html.includes('<!-- SITE_HEADER:START -->')){
   if(p.file==='thankyou.html')continue; // Existing standalone receipt, no header or business flow changes.
   throw Error('Missing shared navigation boundary: '+p.file);
  }
  html=html.replace(/<!-- SITE_HEADER:START -->[\s\S]*?<!-- SITE_HEADER:END -->[\r\n]*/,()=>header+'\n');
  html=html.replace(/<body\b([^>]*)>/i,(tag,attributes)=>{
   const visualByFile={'services/website-development/index.html':'digital','services/it-support/index.html':'infrastructure','services/networking/index.html':'infrastructure','services/security/index.html':'security','services/cloud-hosting/index.html':'cloud'};
   const visual=visualByFile[p.file];
   if(/\bclass=/.test(attributes))return tag.replace(/class="([^"]*)"/,(_,classes)=>{const tokens=classes.split(/\s+/).filter(x=>x&&!x.startsWith('fcg-visual-'));if(!tokens.includes('fcg-connected'))tokens.push('fcg-connected');if(visual)tokens.push('fcg-visual-'+visual);return `class="${tokens.join(' ')}"`;});
   return `<body class="fcg-connected"${attributes}>`;
  });
  if(!html.includes('/assets/fcg-system.css'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/fcg-system.css?v=20261029-nexus1">\n</head>');
  if(!html.includes('/assets/navigation-m3.css'))html=html.replace('</head>','<link rel="stylesheet" href="/assets/navigation-m3.css?v=20261102-m3">\n</head>');
  if(!html.includes('/assets/navigation-motion.js'))html=html.replace('</body>','<script src="/assets/navigation-motion.js?v=20261103-m4" defer></script>\n</body>');
  for(const name of ['package-pages.js'])html=html.replace(new RegExp('/assets/'+name.replace('.','\\.')+'(?:\\?[^"\\s<>]*)?','g'),'/assets/'+name+'?v=20261019-nav1');
  for(const name of ['site-navigation.js','navigation.css'])html=html.replace(new RegExp('/assets/'+name.replace('.','\\.')+'(?:\\?[^\"\\s<>]*)?','g'),'/assets/'+name+'?v=20261020-polish1');
  await writeFile(path.join(root,p.file),html);
  applied++;
 }
 console.log(`Shared navigation applied to ${applied} public pages; standalone receipt preserved.`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){await applyNavigation();const {buildSeo}=await import('./build-seo.mjs');await buildSeo();}
