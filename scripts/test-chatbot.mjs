import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {AssistantEngine} from '../chatbot/engine.mjs';

const root=path.resolve(import.meta.dirname,'..');
const k=Object.fromEntries(await Promise.all(['company','services','packages','projects','faq','intents','synonyms','languages'].map(async n=>[n,JSON.parse(await readFile(path.join(root,'chatbot/knowledge',n+'.json'),'utf8'))])));
const engine=new AssistantEngine(k), checks=[];
for(const [question,service] of [['How much for a website?','website'],['Can you build me a site?','website'],['I need a company website.','website'],['Do you design websites?','website'],['My laptop needs repairs','it'],['We need office Wi-Fi','networking'],['Hikvision cameras','security'],['Need a business landline','voip'],['Professional business email','hosting'],['Social media campaigns','digital']]){
  engine.reset();engine.reply(question);assert.equal(engine.service,service,question);
}
engine.reset();engine.reply('I need a website');assert(engine.reply('How much?').packages.some(p=>p.price.includes('2,999')));
for(const project of k.projects)assert(engine.reply(project.name+' project').text.includes(project.description));
assert(engine.reply('Do you do electric fencing?').text.includes('verified'));
assert(engine.reply('What is the weather tomorrow?').text.includes("don't have enough verified"));
assert(engine.reply('What are your opening hours?').text.includes('08:00'));
assert(engine.reply('What is your registration number?').text.includes('2022/422933/07'));
assert.equal(engine.reply('Speak to our team').links[0].url,'https://wa.me/27638095519');
assert(engine.pricing('website','online store',true).packages.every(p=>/commerce/i.test(p.name)));
assert(!engine.pricing('website','website maintenance prices').packages);
assert(engine.pricing('voip','fanvil device prices').links.some(l=>l.url==='/phone-catalogue/'));
assert.equal(new Set(k.packages.items.map(p=>p.id)).size,k.packages.items.length);
const expired=structuredClone(k);expired.packages.items.forEach(p=>p.reviewAfter='2000-01-01');assert(!new AssistantEngine(expired).pricing('website').packages);
for(const p of k.packages.items){assert(p.source&&p.verifiedOn&&p.reviewAfter&&p.terms);assert(p.price.match(/R\d|Quote/));}
checks.push('Intent paraphrases, service context, all projects, company facts, unknown services, package selection and expiry');
engine.reset();assert(engine.reply('Tell me about Future Creative Group').text.includes(k.company.about));
engine.reset();const software=engine.reply('Software development');assert(/software|business systems/i.test(software.text));assert(!software.text.includes('How many devices need support'));
for(const question of ['What does a vehicle camera cost?','PTZ camera prices','Wi-Fi cameras cost','Do you install gate motors?','Do you install fibre?']){engine.reset();const response=engine.reply(question);assert(!response.packages,question);assert(/verified|confirm availability/i.test(response.text),question);}
checks.push('Company-name enquiries, approved software scope and unsupported vehicle/PTZ/Wi-Fi camera, gate motor and fibre availability without invented prices');

console.log('PASS: '+checks.join('; '));
await import('./test-quotation.mjs');
