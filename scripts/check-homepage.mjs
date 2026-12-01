import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const read=file=>readFile(path.join(root,file),'utf8');
const routes=['/',...JSON.parse(await read('src/homepage-generated-routes.json'))];
const home=await read('index.html');
assert.equal((home.match(/<section\b/g)||[]).length,8);
assert.equal((home.match(/class="hp-service"/g)||[]).length,6);
assert.equal((home.match(/class="hp-package"/g)||[]).length,3);
assert.equal((home.match(/class="pf-card /g)||[]).length,4);
assert(!home.includes('FAQPage'));
const moves=JSON.parse(await read('src/homepage-content-map.json'));
let references=0;
for(const route of routes){
 const html=await read(route.slice(1)+'index.html');
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,route+' H1');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,route+' duplicate IDs');
 for(const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(m[1]);
 for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^(https?:|mailto:|tel:|data:)/.test(m[1]))continue;
  let url=new URL(m[1].replaceAll('&amp;','&'),'http://local'+route);
  const file=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  assert(await stat(path.join(root,url.pathname.slice(1))).catch(()=>false),`${route} missing ${m[1]}`);
  if(url.hash){
   const target=await read(file);
   assert(target.includes(`id="${url.hash.slice(1)}"`)||(url.pathname==='/'&&moves[url.hash.slice(1)]),`${route} missing anchor ${m[1]}`);
  }
  references++;
 }
}
for(const destination of Object.values(moves)){
 const url=new URL(destination,'http://local');const html=await read(url.pathname.slice(1)+'index.html');
 assert(html.includes(`id="${url.hash.slice(1)}"`),'missing relocated anchor '+destination);
}
const services=JSON.parse(await read('src/homepage-services.json'));
for(const service of services){const html=await read(`services/${service.slug}/index.html`);for(const title of service.sourceTitles)assert(html.includes(`<h3>${title}</h3>`),`missing original service ${title}`);}
console.log(`PASS: 8 homepage sections, 6 services, 4 projects, 3 packages, ${routes.length} routes, ${references} references, all relocated anchors and original service cards.`);
