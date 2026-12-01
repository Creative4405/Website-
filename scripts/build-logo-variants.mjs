import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
// Colour-only treatment authorised by FCG on 19 October 2026. The exact original
// raster is embedded as an alpha mask, never traced, filtered or redrawn.
export async function buildLogoVariants({root}){
 const original=await readFile(path.join(root,'assets/fcg-logo-trimmed.webp'));
 const hash=createHash('sha256').update(original).digest('hex');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="478" height="237" viewBox="0 0 478 237"><metadata>Approved colour-only light FCG logo. Exact original alpha mask; source SHA-256 ${hash}.</metadata><defs><mask id="fcg-logo-alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="478" height="237" style="mask-type:alpha"><image width="478" height="237" href="data:image/webp;base64,${original.toString('base64')}"/></mask></defs><path fill="#eaf5f9" mask="url(#fcg-logo-alpha)" d="M0 0h478v237H0z"/></svg>`;
 await writeFile(path.join(root,'assets/fcg-logo-light.svg'),svg);
}
