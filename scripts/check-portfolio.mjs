import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { projects } = JSON.parse(await readFile(path.join(root, 'src/projects.json'), 'utf8'));
const routes = ['/projects/', ...projects.map(p => `/projects/${p.slug}/`)];
const titles = new Set();
const descriptions = new Set();
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const htmlCache = new Map();
const getHtml = async pathname => {
  const file = path.join(root, pathname.replace(/^\//, ''), pathname.endsWith('/') ? 'index.html' : '');
  if (!htmlCache.has(file)) htmlCache.set(file, await readFile(file, 'utf8'));
  return htmlCache.get(file);
};
let checkedLinks = 0;
for (const route of routes) {
  const html = await getHtml(route);
  assert(/<footer>[\s\S]*class="rs-footer-link"[\s\S]*href="\/remote-support\/"/.test(html),`${route}: build must preserve the Remote Support footer action`);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${route}: one H1`);
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert(!titles.has(title), `${route}: unique title`); titles.add(title);
  assert(!descriptions.has(description), `${route}: unique description`); descriptions.add(description);
  assert(html.includes(`rel="canonical" href="https://www.futurecreativegroup.co.za${route}"`));
  assert(sitemap.includes(`<loc>https://www.futurecreativegroup.co.za${route}</loc>`));
  assert(html.includes('property="og:image"'));
  assert(html.includes('aria-label="Breadcrumb"'));
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${route}: duplicate IDs`);
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value = match[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:)/.test(value)) continue;
    const url = new URL(value, `http://local${route}`);
    const location = path.join(root, decodeURIComponent(url.pathname).replace(/^\//, ''));
    const info = await stat(location).catch(() => null);
    assert(info, `${route}: missing file ${value}`);
    if (url.hash) {
      const target = await getHtml(url.pathname);
      assert(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${route}: missing anchor ${value}`);
    }
    checkedLinks++;
  }
  for (const match of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) assert(/rel="[^"]*noopener/.test(match[0]), `${route}: safe external link`);
}
const home = await getHtml('/');
const section = home.split('<!-- PORTFOLIO:START -->')[1].split('<!-- PORTFOLIO:END -->')[0];
assert.equal((section.match(/class="pf-card[ "]/g) || []).length, projects.filter(p => p.homepageFeatured).length);
for (const p of projects.filter(p => p.homepageFeatured)) {
  assert(section.includes(`/projects/${p.slug}/`));
  assert(section.includes(p.websiteUrl));
  assert(p.features.length && p.servicesDelivered.length && p.galleryImages.length);
}
console.log(`PASS: ${routes.length} routes, unique SEO, JSON-LD, sitemap, IDs, ${checkedLinks} local references/anchors, ${projects.filter(p => p.homepageFeatured).length} homepage projects and external-link attributes.`);
