import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {buildSeo} from './build-seo.mjs';
const root=path.resolve(import.meta.dirname,'..');
await import('./build-motion.mjs');
await import('./build-navigation-motion.mjs');
await import('./build-hero-machine.mjs');
await import('./build-flagship-stage.mjs');
await import('./build-smart-workspace.mjs');
// Individual builders temporarily regenerate pages before applying the same
// shared header/SEO transforms. Compare final bytes with the pre-build state so
// unchanged pages do not receive a new sitemap lastmod due to that intermediate
// HTML. Failed builds retain their diagnostics and never reach finalisation.
const state=await readFile(path.join(root,'src/seo-state.json'),'utf8');
for(const script of ['build-homepage.mjs','build-projects.mjs','build-reviews.mjs','build-navigation.mjs']){
 const p=spawnSync(process.execPath,[path.join(root,'scripts',script)],{cwd:root,stdio:'inherit',env:process.env,windowsHide:true});
 if(p.error)throw p.error;if(p.status!==0)process.exit(p.status??1);
}
await writeFile(path.join(root,'src/seo-state.json'),state);
await buildSeo();
