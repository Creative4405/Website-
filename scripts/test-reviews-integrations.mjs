import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {AssistantEngine} from '../chatbot/engine.mjs';
import {loadPublicReviews} from './review-moderation.mjs';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const k=Object.fromEntries(await Promise.all(['company','services','packages','projects','faq','intents','synonyms','languages'].map(async n=>[n,JSON.parse(await read('chatbot/knowledge/'+n+'.json'))])));
const engine=new AssistantEngine(k),reviews=await loadPublicReviews(),checks=[];
for(const phrase of ['customer reviews','client testimonials','leave a review','share my experience','CM Alarm Security customer reviews']){
 engine.reset();const r=engine.reply(phrase);assert(r.links.some(l=>l.url==='/client-reviews/'),phrase);assert(!r.quote);assert(!r.packages);
 if(!reviews.length)assert(r.text.includes('No customer testimonials'));
}
for(const phrase of ['success stories','case studies'])assert(engine.reply(phrase).links.some(l=>l.url==='/client-reviews/#success-stories'));
assert(engine.reply('review my quotation').quote);
assert(engine.reply('review my order').links.some(l=>l.url.includes('/order-online/')));
assert(!engine.reply('my password for customer reviews is private').links.some(l=>l.url.includes('client-reviews')));
checks.push('Assistant review and success-story intents, honest publication count, quotation/order context and secret guard');
const projects=JSON.parse(await read('src/projects.json')).projects;
for(const p of projects){
 const html=await read(`projects/${p.slug}/index.html`);
 for(const text of [p.overview,p.designApproach,...p.servicesDelivered,...p.features])assert(html.includes(text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')),p.slug);
 assert(html.includes(p.websiteUrl));assert(html.includes('data-service="Website Development"'));assert(html.includes('data-message="I would like a website with a similar scope'));
 if(p.id!=='fcg-cloud'){assert(html.includes('/client-reviews/#share-experience'));assert(html.includes('/order-online/?service=website'));}
}
checks.push('All six project routes preserve source copy and destinations; five client stories include reviews, ordering and similar-project enquiry');
const page=await read('client-reviews/index.html'),home=await read('index.html'),about=await read('about/index.html');
assert.equal((page.match(/class="crv-project"/g)||[]).length,5);
assert(!page.includes('href="/projects/fcg-cloud/" aria-label="Explore'));
if(!reviews.length){assert(!page.includes('class="crv-rating"'));assert(!page.includes('"@type":"Review"'));assert(!page.includes('aggregateRating'));assert(about.includes('Client testimonials will appear once verified and approved for publication.'));}
for(const id of ['testimonials','testiWrap','testiTrack','testiPrev','testiNext'])assert(about.includes(`id="${id}"`));
assert(!about.includes('class="testi-card"'));assert(!about.includes('Leave a Review on Google'));assert(!page.includes('Leave Us a Review on Google'));
assert.equal((home.match(/<section\b/g)||[]).length,8);assert(home.includes('/client-reviews/'));assert(!home.includes('src="/assets/client-reviews.mjs'));
assert((await read('sitemap.xml')).includes('https://www.futurecreativegroup.co.za/client-reviews/'));
for(const script of page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){const graph=JSON.parse(script[1]);assert(!JSON.stringify(graph).includes('aggregateRating'));}
checks.push('Zero-review state, five genuine portfolio entries, legacy anchors, eight homepage sections, no homepage feature JS, canonical sitemap and no fabricated rating schema');
console.log('PASS: '+checks.join('; '));
