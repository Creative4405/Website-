import {build} from 'esbuild';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
await build({entryPoints:[path.join(root,'src/smart-workspace-page.js')],outfile:path.join(root,'assets/smart-workspace-page.js'),bundle:true,format:'esm',target:['es2020'],minify:true,external:['/assets/smart-workspace-scene.js','/chatbot/quotation.mjs?v=20261020-managed1']});
await build({entryPoints:[path.join(root,'src/smart-workspace-scene.js')],outfile:path.join(root,'assets/smart-workspace-scene.js'),bundle:true,format:'esm',target:['es2020'],minify:true,legalComments:'eof'});
