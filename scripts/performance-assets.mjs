import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'..'),require=createRequire(import.meta.url);
const read=rel=>readFile(path.join(root,rel),'utf8');
const start='<!-- FCG_PERF_CSS:',end='<!-- FCG_PERF_CSS:END -->';
export function restorePerformanceSources(html){
  return html.replace(/<!-- FCG_PERF_CSS:([A-Za-z0-9+/=]+) -->[\s\S]*?<!-- FCG_PERF_CSS:END -->/g,(_,encoded)=>Buffer.from(encoded,'base64').toString('utf8'));
}
function compact(css){
  // Serialize the parsed CSS without changing selectors, values, specificity or order.
  // In particular, do not use selector merging/rewriting, which regressed earlier profiling.
  const postcss=require(process.env.POSTCSS_MODULE||'postcss'),tree=postcss.parse(css);
  tree.walkComments(node=>{if(!node.text.startsWith('!'))node.remove();});
  tree.walk(node=>{node.raws.before='';if(node.type==='decl')node.raws.between=':';else if(node.type==='rule'||node.type==='atrule'){node.raws.between='';node.raws.after='';}});
  tree.raws.after='';return tree.toString();
}
const cache=new Map();
async function bundle(links){
  const key=links.join('\n');if(cache.has(key))return cache.get(key);
  let css='';
  for(const link of links){
    const href=link.match(/\bhref="([^"]+)"/)[1],filename=new URL(href,'https://local.invalid').pathname;
    let source=await read(decodeURIComponent(filename.slice(1)));
    // Keep relative asset references relative to their original stylesheet.
    source=source.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/g,(all,quote,url)=>/^(?:data:|https?:|\/|#)/i.test(url)?all:`url(${quote}${new URL(url,'https://local.invalid'+filename).pathname}${quote})`);
    css+=source+'\n';
  }
  const output=compact(css),hash=createHash('sha256').update(output).digest('hex').slice(0,16),file=`assets/performance/styles-${hash}.css`;
  await mkdir(path.join(root,'assets/performance'),{recursive:true});await writeFile(path.join(root,file),output,'utf8');
  const result={file,bytes:Buffer.byteLength(output),sourceBytes:Buffer.byteLength(css)};cache.set(key,result);return result;
}
export async function optimizePerformanceHtml(input){
  let html=restorePerformanceSources(input).replace(/<!-- FCG_PERF_HEAD:START -->[\s\S]*?<!-- FCG_PERF_HEAD:END -->/g,'');
  // Older repeated builds appended this same navigation stylesheet again.
  // Keep its last occurrence to preserve the final cascade relative to every
  // intervening stylesheet/inline rule, while avoiding repeated bundle bytes.
  const navigationLinks=[...html.matchAll(/<link\b(?=[^>]*rel="stylesheet")[^>]*href="\/assets\/navigation\.css(?:\?[^\"]*)?"[^>]*>/g)];
  for(const duplicate of navigationLinks.slice(0,-1).reverse())html=html.slice(0,duplicate.index)+html.slice(duplicate.index+duplicate[0].length);
  if(html.includes('/assets/thankyou-fonts.css'))html=html.replace(/<link\b[^>]*href="\/assets\/site-fonts\.css"[^>]*>/g,'');
  const siteFonts=(html.includes('fonts.googleapis.com')&&!html.includes('family=Inter:'))||html.includes('/assets/site-fonts.css'),legacyFonts=siteFonts&&!html.includes('hp-inner');
  // Preserve the families, styles and weights from the former Google Fonts requests.
  html=html.replace(/<link\b(?=[^>]*rel="stylesheet")[^>]*href="https:\/\/fonts\.googleapis\.com[^\"]*"[^>]*>/gi,link=>`<link rel="stylesheet" href="/assets/${link.includes('family=Inter:')?'thankyou-fonts':'site-fonts'}.css">`);
  html=html.replace(/<link\b[^>]*href="https:\/\/fonts\.(?:googleapis|gstatic)\.com"[^>]*>\s*/gi,'');
  const fontStyles=new Set();html=html.replace(/<link\b[^>]*href="\/assets\/(?:site|thankyou)-fonts\.css"[^>]*>/g,tag=>{const url=tag.match(/href="([^"]+)"/)[1];if(fontStyles.has(url))return '';fontStyles.add(url);return tag;});
  let extra='';
  if(legacyFonts)extra=['/assets/projects/fonts/manrope-400-800.woff2','/assets/performance/fonts/playfair-display-700-800.woff2'].map(url=>`<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin>`).join('');
  // Legacy package/catalogue pages previously applied the saved theme after paint.
  if(!html.slice(0,html.indexOf('</head>')).includes("localStorage.getItem('fcg-theme')"))extra+="<script>(function(){try{var d=document.documentElement,s=localStorage.getItem('fcg-theme'),l=s==='light'||(!s&&matchMedia('(prefers-color-scheme:light)').matches);d.classList.toggle('light',l);d.setAttribute('data-theme',l?'light':'dark');}catch(e){}})();</script>";
  if(extra)html=html.replace(/<meta charset=["']UTF-8["']\s*\/?>/i,tag=>tag+'<!-- FCG_PERF_HEAD:START -->'+extra+'<!-- FCG_PERF_HEAD:END -->');
  // Duplicate preload tags cost no second transfer, but add unnecessary discovery work.
  const preloads=new Set();html=html.replace(/<link\b(?=[^>]*rel="preload")(?=[^>]*as="font")[^>]*>/g,tag=>{const url=tag.match(/href="([^"]+)"/)?.[1];if(preloads.has(url))return '';preloads.add(url);return tag;});
  const headEnd=html.indexOf('</head>'),head=html.slice(0,headEnd);
  // Inline styles divide groups: never move a stylesheet across an inline style.
  const tokens=[...head.matchAll(/<link\b(?=[^>]*rel="stylesheet")[^>]*>|<style\b[^>]*>[\s\S]*?<\/style>/gi)];
  const groups=[];let group=[];
  for(const token of tokens){
    const href=token[0].match(/href="([^"]+)"/)?.[1];
    if(token[0].startsWith('<style')||!href?.startsWith('/')||/\b(?:media|disabled|title)=/.test(token[0])){if(group.length)groups.push(group);group=[];continue;}
    group.push(token);
  }if(group.length)groups.push(group);
  // Replace from the end so token offsets remain valid.
  for(const entries of groups.reverse()){
    const links=entries.map(t=>t[0]),result=await bundle(links),saved=Buffer.from(links.join('')).toString('base64');
    for(const entry of entries.slice(1).reverse())html=html.slice(0,entry.index)+html.slice(entry.index+entry[0].length);
    let stylesheet=`<link rel="stylesheet" href="/${result.file}">`;
    if(/<body\b[^>]*class="[^"]*\bhp-home\b/.test(html)&&links.some(link=>link.includes('/assets/homepage-bundle'))){
      // Cold-load profiling favored one copy of the complete CSS in the HTML
      // over duplicating a critical subset plus a background stylesheet. Keep
      // every selector, declaration and cascade position unchanged. This also
      // works without JavaScript and removes the stylesheet request entirely.
      // Tradeoff: the homepage HTML is larger and cannot reuse a separate CSS
      // cache entry. Other pages retain their shared, cacheable stylesheets.
      const complete=await read(result.file);
      stylesheet=`<style data-fcg-home-css="${result.file}">${complete}</style>`;
    }
    const first=entries[0],replacement=`${start}${saved} -->${stylesheet}${end}`;
    html=html.slice(0,first.index)+replacement+html.slice(first.index+first[0].length);
  }
  const versions=['site-polish.js','enquiry.js','booking-form.mjs'];
  for(const file of versions)html=html.replace(new RegExp('/assets/'+file.replace('.','\\.')+'(?:\\?[^"\\s<>]*)?','g'),'/assets/'+file+'?v=20261019-order1');
  for(const file of ['package-pages.js','portfolio.js','service-details.js'])html=html.replace(new RegExp('/assets/'+file.replace('.','\\.')+'(?:\\?[^"\\s<>]*)?','g'),'/assets/'+file+'?v=20261019-nav1');
  html=html.replace(/\/assets\/site-navigation\.js(?:\?[^\"\s<>]*)?/g,'/assets/site-navigation.js?v=20261020-polish1');
  for(const file of ["booking-form.mjs", "booking.mjs", "client-reviews.mjs", "engine.mjs", "enquiry.js", "estimator-handover.mjs", "loader.js", "order-handover.mjs", "order-online.mjs", "order.mjs", "price-estimator.mjs", "quotation-form.mjs", "quotation.mjs", "remote-support.mjs", "site-polish.js", "widget.mjs"]){for(const dir of ['assets','chatbot'])html=html.replace(new RegExp('/'+dir+'/'+file.replaceAll('.','\\.')+'(?:\\?[^\"\\s<>]*)?','g'),'/'+dir+'/'+file+'?v=20261020-managed1');}
  return html;
}
