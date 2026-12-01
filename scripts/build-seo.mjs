import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {restorePerformanceSources,optimizePerformanceHtml} from './performance-assets.mjs';
import {buildAssistantPerformance} from './build-assistant-performance.mjs';

const root=path.resolve(import.meta.dirname,'..'),read=rel=>readFile(path.join(root,rel),'utf8'),write=(rel,text)=>writeFile(path.join(root,rel),text,'utf8');
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=value=>value.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const text=value=>decode(value.replace(/<[^>]*>/g,'')).trim();
const exclude=new Set(['portal','fcgportal','auth','src','docs','scripts','chatbot','node_modules','.git','.vscode','public']);
async function publicHtml(folder=''){let files=[];for(const entry of await readdir(path.join(root,folder),{withFileTypes:true})){if(exclude.has(entry.name)||/^google[a-z0-9]+\.html$/i.test(entry.name))continue;const name=path.posix.join(folder,entry.name);if(entry.isDirectory())files.push(...await publicHtml(name));else if(entry.name.endsWith('.html'))files.push(name);}return files;}
const route=rel=>'/'+(rel.endsWith('index.html')?rel.slice(0,-10):rel);
const meta=(html,key)=>decode(html.match(new RegExp('<meta\\b(?=[^>]*(?:name|property)="'+key.replaceAll(':','\\:')+'")[^>]*content="([^"]*)"[^>]*>','i'))?.[1]||'');
function setMeta(html,key,value,property=false){const re=new RegExp('<meta\\b(?=[^>]*(?:name|property)="'+key+'")[^>]*>','gi'),tag=`<meta ${property?'property':'name'}="${key}" content="${esc(value)}">`;let used=false;html=html.replace(re,()=>{if(used)return '';used=true;return tag;});return used?html:html.replace('</head>',tag+'\n</head>');}
function contextBlock(slug,info){
  return `<!-- SEO_CONTEXT:START --><section class="seo-context"><div class="hp-container"><h2>${esc(info.heading)}</h2><p>${esc(info.text)} <a href="/about/coverage/">See service coverage</a>.</p><div class="seo-related">${info.links.map(([label,url])=>`<a href="${esc(url)}">${esc(label)}</a>`).join('')}</div><h3>Before you enquire</h3><div class="seo-questions">${info.questions.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div><p class="seo-enquire"><a href="/#quote-form">Get a quotation</a><a href="/book-consultation/">Book a consultation</a></p></div></section><!-- SEO_CONTEXT:END -->`;
}
async function homeCss(files){
  let css=await read('assets/homepage-bundle.css');const before=Buffer.byteLength(css),require=createRequire(import.meta.url);let removedRules=0,minified=false;
  // Conservative pruning: only simple selectors requiring absent, non-runtime classes.
  // Functional pseudos/attribute selectors stay. Static homepage/portfolio classes
  // must exist in this page or a runtime source; generated form/widget namespaces stay.
  try{
    const postcss=require(process.env.POSTCSS_MODULE||'postcss'),sources=[restorePerformanceSources(await read('index.html'))];
    for(const dir of ['assets','chatbot'])for(const item of await readdir(path.join(root,dir)))if(/\.(?:m?js)$/.test(item))sources.push(await read(dir+'/'+item));
    const known=new Set(sources.join('\n').match(/[A-Za-z_][A-Za-z0-9_-]*/g)||[]),tree=postcss.parse(css);
    tree.walkRules(rule=>{
      if(/[\[(]/.test(rule.selector)||/keyframes/i.test(rule.parent?.name||''))return;
      const impossible=rule.selector.split(',').every(selector=>{
        const classes=[...selector.matchAll(/\.([A-Za-z_][A-Za-z0-9_-]*)/g)].map(m=>m[1]);
        return classes.some(name=>!known.has(name)&&!/^(?:fcg-|q-|cf-|bk-|is-|seo-)/.test(name));
      });if(impossible){rule.remove();removedRules++;}
    });css=tree.toString();
  }catch{console.log('Optional PostCSS unavailable; keeping all homepage CSS rules.');}
  // Keep original selector/declaration serialization. Selector compaction did
  // not improve blocking time in local profiling, so it is not shipped.
  await write('assets/homepage-bundle.optimized.css',css);return {originalBytes:before,outputBytes:Buffer.byteLength(css),removedRules,minified};
}

export async function buildSeo(){
  await buildAssistantPerformance();
  const config=JSON.parse(await read('src/seo.json')),images=JSON.parse(await read('src/seo-images.json')),origin=config.origin,company=config.company;
  const state=JSON.parse(await read('src/seo-state.json').catch(()=>'{}')),files=await publicHtml(),pageRecords={};
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const cssReport=await homeCss(files);
  for(const file of files){
    const url=route(file),canonical=origin+url,before=await read(file);let html=restorePerformanceSources(before);
    const persistedSchemas=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].flatMap(m=>{const data=JSON.parse(m[1]);return data['@graph']||[data];});
    html=html.replace(/<!-- FCG_SEO_HEAD:START -->[\s\S]*?<!-- FCG_SEO_HEAD:END -->/g,'');
    const originalTitle=text(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||'Future Creative Group'),entry=config.pages[url]||{};
    const title=entry.title||originalTitle,description=entry.description||meta(html,'description'),h1=text(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||title);
    if(!description)throw Error('Missing page description: '+file);
    html=html.replace(/<title>[\s\S]*?<\/title>/i,`<title>${esc(title)}</title>`);
    html=html.replace(/<link\b(?=[^>]*rel="canonical")[^>]*>\s*/gi,'');
    const noindex=config.noindex.includes(url);
    for(const [key,value]of Object.entries({'description':description,'robots':noindex?'noindex,follow':'index,follow,max-image-preview:large','twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description}))html=setMeta(html,key,value);
    let image=meta(html,'og:image')||origin+'/logo.png';if(image.startsWith('/'))image=origin+image;
    if(/^\/projects\/[^/]+\/$/.test(url)){const oldImage=html.match(/<img[^>]*class="[^"<]*"[^>]*src="([^"]+)"/i)?.[1];if(oldImage?.startsWith('/assets/projects/'))image=origin+oldImage;}
    for(const [key,value]of Object.entries({'og:title':title,'og:description':description,'og:url':canonical,'og:type':'website','og:site_name':company.name,'og:locale':'en_ZA','og:image':image,'og:image:alt':url.startsWith('/projects/')&&url!=='/projects/'?h1+' website screenshot':company.legalName+' logo'}))html=setMeta(html,key,value,true);
    html=setMeta(html,'twitter:image',image);const dimensions=images.dimensions[new URL(image).pathname];
    if(dimensions){html=setMeta(html,'og:image:width',String(dimensions[0]),true);html=setMeta(html,'og:image:height',String(dimensions[1]),true);}
    const oldSchemas=persistedSchemas;
    const organization={'@type':'Organization','@id':origin+'/#organization',name:company.name,legalName:company.legalName,url:origin+'/',logo:{'@type':'ImageObject',url:origin+company.logo,width:478,height:237},description:'Tembisa-based IT, security and digital solutions provider serving Gauteng, with selected services elsewhere in South Africa subject to scope and availability.',telephone:company.telephone,email:company.email,sameAs:company.social,areaServed:[{'@type':'AdministrativeArea',name:'Gauteng, South Africa'},{'@type':'Country',name:'South Africa'}],contactPoint:{'@type':'ContactPoint',contactType:'sales',telephone:company.telephone,email:company.email,availableLanguage:'English',hoursAvailable:{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'08:00',closes:'17:00'}}};
    const webpage={'@type':url==='/projects/'||url==='/services/'||url==='/phone-catalogue/'?'CollectionPage':url==='/contact/'?'ContactPage':url==='/about/'?'AboutPage':'WebPage','@id':canonical+'#webpage',url:canonical,name:title,description,inLanguage:'en-ZA',isPartOf:{'@id':origin+'/#website'},about:{'@id':origin+'/#organization'},primaryImageOfPage:{'@type':'ImageObject',url:image}};
    const graph=[organization,{'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:company.name,inLanguage:'en-ZA',publisher:{'@id':origin+'/#organization'}},webpage];
    if(url!=='/'){
      const parts=[['Home','/']];
      if(url.startsWith('/services/')&&url!=='/services/')parts.push(['Services','/services/']);
      if(url.startsWith('/projects/')&&url!=='/projects/')parts.push(['Projects','/projects/']);
      if(url.startsWith('/packages/'))parts.push(['Packages','/packages.html']);
      if(url.startsWith('/about/')&&url!=='/about/')parts.push(['About','/about/']);
      parts.push([h1,url]);graph.push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:parts.map(([name,route],i)=>({'@type':'ListItem',position:i+1,name,item:origin+route}))});webpage.breadcrumb={'@id':canonical+'#breadcrumb'};
    }
    for(const node of oldSchemas)if(['CreativeWork','FAQPage'].includes(node['@type']))graph.push(node);
    if(/^\/services\/[^/]+\/$/.test(url)||url==='/managed-services/')graph.push({'@type':'Service','@id':canonical+'#service',name:h1,description,url:canonical,provider:{'@id':origin+'/#organization'},areaServed:{'@type':'AdministrativeArea',name:'Gauteng, South Africa'}});
    html=html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi,'');
    if(url==='/services/'&&!html.includes('id="service-categories-title"'))html=html.replace('<section class="hp-core"><div class="hp-container">','<section class="hp-core"><div class="hp-container"><h2 id="service-categories-title">Explore our technology services</h2>');
    html=html.replace(/<h4(\b[^>]*)>([\s\S]*?)<\/h4>/gi,(_,attrs,content)=>'<h3'+(attrs.includes('class=')?attrs.replace(/class="/,'class="seo-former-h4 '):attrs+' class="seo-former-h4"')+'>'+content+'</h3>');
    const slug=url.match(/^\/services\/([^/]+)\/$/)?.[1],context=slug&&config.serviceContext[slug];
    html=html.replace(/<!-- SEO_CONTEXT:START -->[\s\S]*?<!-- SEO_CONTEXT:END -->/g,'');if(context)html=html.replace('</main>',contextBlock(slug,context)+'</main>');
    html=html.replace(/<link\b[^>]*href="\/assets\/seo\.css[^"<>]*"[^>]*>\s*/g,'');
    const needsSeoStyles=context||html.includes('seo-former-h4')||url==='/services/';
    // Fonts used above the fold: no external font request or speculative third-party connection.
    const usesLocalFonts=html.includes('portfolio-fonts.css')||html.includes('homepage-bundle');
    html=html.replace(/<link\b[^>]*data-seo-font[^>]*>\s*/g,'');
    const preloads=!noindex&&usesLocalFonts?['manrope-400-800.woff2','archivo-500-800.woff2'].map(font=>`<link data-seo-font rel="preload" href="/assets/projects/fonts/${font}" as="font" type="font/woff2" crossorigin>`).join(''):'';
    html=html.replace('</head>','<!-- FCG_SEO_HEAD:START --><link rel="canonical" href="'+canonical+'"><script id="fcg-seo-schema" type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')+'</script>'+(needsSeoStyles?'<link rel="stylesheet" href="/assets/seo.css?v=20261016-seo1">':'')+preloads+'<!-- FCG_SEO_HEAD:END --></head>');
    if(url==='/')html=html.replace(/\/assets\/homepage-bundle(?:\.min|\.optimized)?\.css(?:\?[^"\s]*)?/g,'/assets/homepage-bundle.optimized.css?v=20261016-seo1');
    html=html.replaceAll('/assets/site-polish.js?v=20261020-managed1','/assets/site-polish.js?v=20261020-managed1');
    // Reuse the existing high-quality WebP equivalents on every public page,
    // including the VoIP service/signup pages that still referenced the PNGs.
    for(const [old,replacement]of Object.entries(images.replacements))html=html.replaceAll(old,replacement);
    if(url==='/phone-catalogue/'){
      html=html.replace('angle-${index + 1}.png','angle-${index + 1}.webp').replace(/\s*availability: 'https:\/\/schema.org\/InStock',/g,'');
      html=html.replace(/const graph = \[\s*\{\s*'@type': 'Organization',[\s\S]*?\},\s*(?=\{)/,"const graph = [\n    ");
    }
    html=html.replace(/<img\b[^>]*>/gi,tag=>{const src=tag.match(/\bsrc="([^"]+)"/)?.[1],dims=src&&images.dimensions[src.startsWith('./')?'/'+src.slice(2):src];if(!dims)return tag;
      if(!/\bwidth=/.test(tag))tag=tag.replace(/\s*\/?>(?=$)/,` width="${dims[0]}" height="${dims[1]}">`);
      if(!/\bdecoding=/.test(tag))tag=tag.replace('>',' decoding="async">');return tag;});
    html=await optimizePerformanceHtml(html);
    const hash=createHash('sha256').update(html).digest('hex'),previous=state[url];let lastmod=previous?.lastmod;
    if(previous?.hash!==hash&&(previous||html!==before))lastmod=today;
    state[url]={hash,...(lastmod?{lastmod}:{})};pageRecords[url]={file,title,description,canonical,indexable:!noindex,...(lastmod?{lastmod}:{})};
    if(html!==before)await write(file,html);
  }
  const entries=Object.values(pageRecords).filter(p=>p.indexable).sort((a,b)=>a.canonical.localeCompare(b.canonical));
  await write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.map(p=>`  <url><loc>${esc(p.canonical)}</loc>${p.lastmod?'<lastmod>'+p.lastmod+'</lastmod>':''}</url>`).join('\n')+'\n</urlset>\n');
  await write('src/seo-state.json',JSON.stringify(state,null,2)+'\n');await write('src/seo-pages.json',JSON.stringify(pageRecords,null,2)+'\n');
  console.log(JSON.stringify({pages:files.length,indexable:entries.length,canonicalOrigin:origin,homepageCSS:cssReport}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await buildSeo();
