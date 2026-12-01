import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
export async function buildAssistantPerformance(){
  const knowledge={};
  for(const name of ['company','services','packages','projects','faq','intents','synonyms','languages'])knowledge[name]=JSON.parse(await readFile(path.join(root,`chatbot/knowledge/${name}.json`),'utf8'));
  const json=JSON.stringify(knowledge),hash=createHash('sha256').update(json).digest('hex').slice(0,16),url=`/assets/performance/knowledge-${hash}.json`;
  await mkdir(path.join(root,'assets/performance'),{recursive:true});await writeFile(path.join(root,url.slice(1)),json,'utf8');
  const file=path.join(root,'chatbot/widget.mjs'),before=await readFile(file,'utf8');
  const after=before.replace(/const KNOWLEDGE_URL='[^']*';/,`const KNOWLEDGE_URL='${url}';`);
  if(before!==after)await writeFile(file,after,'utf8');
}
