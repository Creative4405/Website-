import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');
const write = async (file, content) => {
  await mkdir(path.dirname(path.join(root, file)), { recursive: true });
  await writeFile(path.join(root, file), content, 'utf8');
};
const { projects: source } = JSON.parse(await read('src/projects.json'));
const projects = [...source].sort((a, b) => a.displayOrder - b.displayOrder);
const homepageProjects = projects.filter(p => p.homepageFeatured);
const homepageAvailability=JSON.parse(await read('src/homepage2-project-availability.json'));
const site = 'https://www.futurecreativegroup.co.za';
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arrow = '<span aria-hidden="true">↗</span>';
const route = p => `/projects/${p.slug}/`;
const host = p => new URL(p.websiteUrl).hostname.replace(/^www\./, '');
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const list = items => items.map(item => `<li>${escape(item)}</li>`).join('');
const link = (href, label, secondary = false) => `<a class="pf-button${secondary ? ' pf-button--quiet' : ''}" href="${escape(href)}">${label}${arrow}</a>`;
const external = p => `<a class="pf-live" href="${escape(p.websiteUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Visit ${escape(p.client)} live website (opens in a new tab)">Visit Live Website ${arrow}</a>`;
const categories = ['All Projects', 'Website Development', 'E-Commerce', 'Corporate Websites', 'Security Websites', 'Cloud Platforms'].filter(c => c === 'All Projects' || projects.some(p => p.categories.includes(c)));

for (const p of projects) {
  if (!/^[a-z0-9-]+$/.test(p.slug) || !/^https:\/\//.test(p.websiteUrl)) throw new Error(`Invalid project: ${p.id}`);
  for (const file of [p.thumbnail, p.heroScreenshot, ...p.galleryImages.map(i => i.src)]) await readFile(path.join(root, file.slice(1)));
}
if (new Set(projects.map(p => p.slug)).size !== projects.length) throw new Error('Duplicate project slug');

const image = (p, eager = false) => `<img src="${escape(p.heroScreenshot)}" srcset="${escape(p.thumbnail)} 800w, ${escape(p.heroScreenshot)} 1600w" sizes="${eager ? '(max-width: 760px) 92vw, 1200px' : '(max-width: 760px) 92vw, (max-width: 1100px) 45vw, 590px'}" alt="${escape(p.galleryImages[0].alt)}" width="${p.screenshotWidth}" height="${p.screenshotHeight}" loading="${eager ? 'eager' : 'lazy'}" ${eager ? 'fetchpriority="high"' : ''} decoding="async">`;
const browserBar = p => `<span class="pf-browser-bar"><span class="pf-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${host(p)}</span><span aria-hidden="true">↗</span></span>`;
function card(p, index, { compact = false, filter = false, homepage = false } = {}) {
  const liveNote=homepage&&homepageAvailability.unavailable[p.slug];
  return `<article class="pf-card${compact ? ' pf-card--compact' : ''}"${filter ? ` data-project-category="${escape(p.categories.join('|'))}"` : ''} style="--project-accent:${p.accent}" aria-labelledby="${filter ? 'all' : 'card'}-${p.slug}">
    <a class="pf-preview" href="${route(p)}" aria-label="View ${escape(p.client)} project">${browserBar(p)}<span class="pf-screen">${image(p)}<span class="pf-preview-action" aria-hidden="true">Explore project ${arrow}</span></span></a>
    <div class="pf-card-copy"><div class="pf-card-meta"><span>${escape(p.category)}</span><span class="pf-number">${String(index + 1).padStart(2, '0')}</span></div>
    <h3 id="${filter ? 'all' : 'card'}-${p.slug}"><a href="${route(p)}">${escape(p.client)}</a></h3><p>${escape(p.description)}</p>
    <ul class="pf-tags" aria-label="Project highlights">${list(p.highlights)}</ul>
    <div class="pf-card-actions">${link(route(p), 'View Project')}${liveNote?external(p).replace('Visit Live Website','Live Website (Unavailable)'):external(p)}${liveNote?`<p class="hp2-live-note">${escape(liveNote)}</p>`:''}</div></div>
  </article>`;
}
const sectionHead = (kicker, title, text = '') => `<div class="pf-section-head"><div><p class="pf-kicker">${kicker}</p><h2>${title}</h2></div>${text ? `<p>${text}</p>` : ''}</div>`;
const cta = `<section class="pf-cta"><div class="pf-container"><p class="pf-kicker">Let’s build what’s next</p><h2>Your Business Could Be<br>Our Next <em>Success Story.</em></h2><p>From professional business websites to complete digital solutions, Future Creative Group helps businesses establish a stronger online presence.</p><div class="pf-actions">${link('/#quote-form', 'Start Your Project')}${link('/packages/website-design.html', 'Explore Website Packages', true)}</div><div class="pf-cta-signoff"><span>Future Creative Group</span><span>IT · Security · Digital Solutions</span></div></div></section>`;

let home = await read('index.html');
const flagshipHome=home.includes('data-homepage-version="2"');
const startMarker = '<!-- PORTFOLIO:START -->';
const endMarker = '<!-- PORTFOLIO:END -->';
const homeSection = `${startMarker}
<section id="projects" class="pf-home pf-scope" aria-labelledby="portfolio-heading"><div class="pf-container">
  <div class="pf-home-heading"><div><p class="pf-kicker">Selected work / Digital experiences</p><h2 id="portfolio-heading">${flagshipHome?'Built for real businesses.<br><em>Made to make a difference.</em>':'Selected work.<br><em>Real businesses.</em>'}</h2></div><p>Websites and digital platforms shaped around the businesses they represent.</p></div>
  <div class="pf-collection-line"><span>Website design &amp; development</span><span>${String(homepageProjects.length).padStart(2, '0')} selected projects</span></div>
  <div class="pf-grid">${homepageProjects.map((p, i) => card(p, i, { compact: true, homepage:flagshipHome })).join('\n')}</div>
  <div class="pf-home-end"><p>Different industries. The same attention to detail.</p>${link('/projects/', 'Explore All Projects')}</div>
  ${flagshipHome?'':'<!-- REVIEWS_HOME:START --><!-- REVIEWS_HOME:END -->'}
</div></section>
${endMarker}`;
if (home.includes(startMarker)) {
  home = home.slice(0, home.indexOf(startMarker)) + homeSection + home.slice(home.indexOf(endMarker) + endMarker.length);
} else {
  const section = /<section id="projects">[\s\S]*?<\/section>/;
  if (!section.test(home)) throw new Error('Homepage project section not found');
  home = home.replace(section, homeSection);
}
if (!home.includes('/assets/portfolio.css') && !home.includes('/assets/homepage-bundle.css')) home = home.replace('</head>', '<link rel="stylesheet" href="/assets/portfolio.css?v=20261015-1"><link rel="stylesheet" href="/assets/navigation.css">\n</head>');
if (!home.includes('/assets/portfolio.js')) home = home.replace('</body>', '<script src="/assets/portfolio.js?v=20261019-reviews1" defer></script>\n</body>');
await write('index.html', home);

// The established site header/footer are the shared shell; project content comes only from JSON.
const header = await read('src/site-header.html');
const footer = await read('src/site-footer.html');
const themeInit = home.match(/<script>[\s\S]*?<\/script>/)[0];
function page({ title, description, url, social, body, schema }) {
  return `<!DOCTYPE html>
<html lang="en-ZA" class="no-js"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${themeInit}
<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="${site}${url}">
<meta name="theme-color" content="#090e18"><meta property="og:type" content="website"><meta property="og:site_name" content="Future Creative Group"><meta property="og:locale" content="en_ZA"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${site}${url}"><meta property="og:image" content="${site}${social}"><meta property="og:image:alt" content="${escape(title)} website portfolio preview"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${site}${social}">
<link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="preload" href="/assets/projects/fonts/archivo-500-800.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/projects/fonts/manrope-400-800.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/portfolio-fonts.css?v=20261015-1">
<link rel="stylesheet" href="/assets/package-pages.css"><link rel="stylesheet" href="/assets/site-polish.css?v=20260722-footer-final"><link rel="stylesheet" href="/assets/css/icon-fixes.css?v=20260715-3"><link rel="stylesheet" href="/assets/theme.css?v=20260827-p0"><link rel="stylesheet" href="/assets/portfolio.css?v=20261015-1"><link rel="stylesheet" href="/assets/navigation.css">
<script type="application/ld+json">${json(schema)}</script></head><body class="portfolio-page" id="top"><a class="pf-skip" href="#main">Skip to content</a>${header}<main id="main" class="pf-scope">${body}</main>${footer}
<script src="/assets/package-pages.js?v=20260702" defer></script><script src="/assets/site-polish.js?v=20261020-managed1" defer></script><script src="/assets/portfolio.js?v=20261019-reviews1" defer></script><script src="/assets/enquiry.js?v=20261020-managed1" defer></script><script src="/assets/site-navigation.js" defer></script></body></html>\n`;
}
function breadcrumbs(p) {
  return `<nav class="pf-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li>${p ? '<a href="/projects/">Our Projects</a>' : '<span aria-current="page">Our Projects</span>'}</li>${p ? `<li><span aria-current="page">${escape(p.client)}</span></li>` : ''}</ol></nav>`;
}
const breadcrumbSchema = p => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site + '/' }, { '@type': 'ListItem', position: 2, name: 'Our Projects', item: site + '/projects/' }, ...(p ? [{ '@type': 'ListItem', position: 3, name: p.client, item: site + route(p) }] : [])] });
const featured = projects.filter(p => p.featured);
const indexBody = `<section class="pf-hero"><div class="pf-container">${breadcrumbs()}<div class="pf-hero-top"><p class="pf-kicker">The Future Creative Group portfolio</p><span class="pf-edition">Selected work / ${String(projects.length).padStart(2, '0')}</span></div><h1>Digital Experiences<br>Built to Make <em>an Impact.</em></h1><div class="pf-hero-bottom"><p>Discover the websites, digital platforms and technology solutions we’ve created for businesses across different industries.</p><a class="pf-text-link" href="#all-projects">Discover our work <span aria-hidden="true">↓</span></a></div></div></section>
<section class="pf-section pf-featured"><div class="pf-container">${sectionHead('In focus', 'Distinct businesses.<br>Considered digital identities.', 'A closer look at two projects, each shaped around the business it represents.')}<div class="pf-grid">${featured.map((p, i) => card(p, i)).join('')}</div></div></section>
<section class="pf-section" id="all-projects"><div class="pf-container">${sectionHead('The collection', 'Explore our projects.', 'From business websites to product storefronts and cloud platforms.')}<div class="pf-filter-row"><div class="pf-filters" role="group" aria-label="Filter projects by category" hidden>${categories.map((c, i) => `<button type="button" data-filter="${escape(c)}" aria-pressed="${i === 0}" aria-controls="project-grid">${escape(c)}</button>`).join('')}</div><p class="pf-count" role="status" aria-live="polite" aria-atomic="true">${projects.length} projects</p></div><div id="project-grid" class="pf-grid">${projects.map((p, i) => card(p, i, { filter: true })).join('')}</div></div></section>
<section class="pf-section pf-approach"><div class="pf-container">${sectionHead('Our development approach', 'Purpose first.<br>Detail in every step.', 'Website design and development from Gauteng, for businesses across South Africa.')}<ol class="pf-steps"><li><span>01 / Discover</span><h3>Understand the business.</h3><p>Define the audience, content and the actions your website needs to support.</p></li><li><span>02 / Design</span><h3>Give the brand direction.</h3><p>Shape a clear structure and visual experience around your identity and services.</p></li><li><span>03 / Develop</span><h3>Build for real use.</h3><p>Develop responsive pages, practical navigation and straightforward enquiry pathways.</p></li><li><span>04 / Deliver</span><h3>Check the details.</h3><p>Review content, layouts and interactions before preparing the website for launch.</p></li></ol></div></section>
<section class="pf-section"><div class="pf-container pf-capabilities">${sectionHead('Technologies &amp; services', 'The craft behind<br>the experience.')}<div><p>We select the implementation to suit the project. These are the design and development services represented in our work.</p><ul class="pf-capability-list">${['Website design & development', 'Responsive interfaces', 'E-commerce presentation', 'Corporate & service websites', 'Brand implementation', 'Hosting, email & domains through FCG Cloud'].map((s, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${s}</li>`).join('')}</ul>${link('/packages/website-design.html', 'Explore Website Packages', true)}</div></div></section>${cta}`;
await write('projects/index.html', page({ title: 'Our Projects | Future Creative Group', description: 'Explore business websites, e-commerce storefronts, corporate websites and cloud platforms designed by Future Creative Group in South Africa.', url: '/projects/', social: featured[0].heroScreenshot, body: indexBody, schema: { '@context': 'https://schema.org', '@graph': [breadcrumbSchema(), { '@type': 'CollectionPage', name: 'Our Projects | Future Creative Group', url: site + '/projects/', mainEntity: { '@type': 'ItemList', itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.client, url: site + route(p) })) } }] } }));

for (const [index, p] of projects.entries()) {
  const similarProject = `<a class="pf-button pf-button--quiet lead-cta" href="/#quote-form" data-service="Website Development" data-message="${escape(`I would like a website with a similar scope to the ${p.client} project. Please discuss my requirements.`)}">Request Similar Website${arrow}</a>`;
  const clientEvidence = p.id === 'fcg-cloud' ? '' : `<section class="pf-section"><div class="pf-container pf-story"><div><p class="pf-kicker">Project evidence</p><h2>Delivered work.<br>Clear next steps.</h2></div><div><p>These screenshots and features document the website presentation delivered for ${escape(p.client)}. They do not represent customer feedback or measured business outcomes.</p><div class="pf-actions">${link('/client-reviews/', 'Client Reviews', true)}${link('/order-online/?service=website', 'Configure a Website Request', true)}${link('/packages/website-design.html', 'Website Packages', true)}</div><p>Worked with our team? <a href="/client-reviews/#share-experience">Share your experience</a>.</p></div></div></section>`;
  const mobile = p.galleryImages.find(i => i.kind === 'mobile');
  const related = projects.filter(other => other.id !== p.id).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 2);
  const previous = projects[(index + projects.length - 1) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const gallery = p.galleryImages.map((img, i) => `<figure class="pf-gallery-item pf-gallery-item--${img.kind}"><a href="${img.src}" data-gallery="${i}" aria-label="Enlarge ${escape(img.label)} screenshot of ${escape(p.client)}">${img.kind === 'desktop' ? browserBar(p) : '<span class="pf-phone-speaker" aria-hidden="true"></span>'}<img src="${img.src}" alt="${escape(img.alt)}" width="${img.kind === 'mobile' ? 390 : 1600}" height="${img.kind === 'mobile' ? 844 : 860}" loading="lazy" decoding="async"><span class="pf-enlarge" aria-hidden="true">Enlarge ↗</span></a><figcaption>${escape(img.label)}</figcaption></figure>`).join('');
  const body = `<section class="pf-case-hero"><div class="pf-container">${breadcrumbs(p)}<p class="pf-kicker">${escape(p.category)} / Project ${String(index + 1).padStart(2, '0')}</p><h1>${escape(p.client)}<span>${escape(p.designNote)}</span></h1><div class="pf-case-intro"><p>${escape(p.description)}</p><div class="pf-actions">${external(p)}${similarProject}</div></div><dl class="pf-facts"><div><dt>Client</dt><dd>${escape(p.client)}</dd></div><div><dt>Industry</dt><dd>${escape(p.industry)}</dd></div><div><dt>Our contribution</dt><dd>${escape(p.servicesDelivered.slice(0, 2).join(' · '))}</dd></div></dl><a class="pf-case-preview pf-preview" href="${p.heroScreenshot}" data-gallery="0" aria-label="Enlarge ${escape(p.client)} desktop screenshot">${browserBar(p)}${image(p, true)}<span class="pf-enlarge" aria-hidden="true">Explore the details ↗</span></a></div></section>
<section class="pf-section"><div class="pf-container pf-story"><div><p class="pf-kicker">01 / The challenge</p><h2>A website with<br>a clear purpose.</h2></div><div><p class="pf-lead">${escape(p.overview)}</p><h3>Website objectives and requirements</h3><ol class="pf-objectives">${list(p.objectives)}</ol></div></div></section>
<section class="pf-section pf-approach"><div class="pf-container pf-story"><div><p class="pf-kicker">02 / Our solution</p><h2>Built around<br>the business.</h2><p>${escape(p.designApproach)}</p></div><div class="pf-delivered"><h3>Deliverables</h3><ul class="pf-delivery-list">${list(p.servicesDelivered)}</ul><h3>Documented website features</h3><ul class="pf-feature-list">${list(p.features)}</ul></div></div></section>
<section class="pf-section"><div class="pf-container">${sectionHead('03 / The experience', 'A closer look.', 'Explore the actual website presentation. Select a preview to enlarge it.')}<div class="pf-gallery${mobile ? '' : ' pf-gallery--desktop'}">${gallery}${mobile ? '' : '<aside class="pf-asset-note"><span class="pf-kicker">Mobile view</span><h3>Mobile preview coming soon.</h3><p>An approved mobile screenshot is not yet available for this project. Explore the desktop capture or visit the website.</p></aside>'}</div></div></section>
${clientEvidence}
<nav class="pf-project-nav pf-container" aria-label="Previous and next projects"><a href="${route(previous)}"><span>← Previous project</span><strong>${escape(previous.client)}</strong></a><a href="/projects/" class="pf-back">All projects</a><a href="${route(next)}"><span>Next project →</span><strong>${escape(next.client)}</strong></a></nav>
<section class="pf-section"><div class="pf-container">${sectionHead('Continue exploring', 'Related projects.')}<div class="pf-grid">${related.map((other, i) => card(other, i, { compact: true })).join('')}</div></div></section>${cta}
<dialog class="pf-lightbox" aria-labelledby="gallery-title"><div class="pf-lightbox-toolbar"><p id="gallery-title">Website preview</p><button type="button" data-close aria-label="Close screenshot gallery">Close <span aria-hidden="true">×</span></button></div><div class="pf-lightbox-stage"><img src="${p.heroScreenshot}" alt="${escape(p.galleryImages[0].alt)}"></div><div class="pf-lightbox-controls"><button type="button" data-previous aria-label="Previous screenshot">← Previous</button><span data-position aria-live="polite"></span><button type="button" data-next aria-label="Next screenshot">Next →</button></div></dialog>`;
  await write(`projects/${p.slug}/index.html`, page({ title: `${p.client} Website Project | Future Creative Group`, description: p.description, url: route(p), social: p.heroScreenshot, body, schema: { '@context': 'https://schema.org', '@graph': [breadcrumbSchema(p), { '@type': 'CreativeWork', name: p.title, description: p.description, url: site + route(p), image: site + p.heroScreenshot, creator: { '@type': 'Organization', name: 'Future Creative Group', url: site + '/' }, about: { '@type': 'WebSite', name: p.client, url: p.websiteUrl }, genre: p.category, inLanguage: 'en-ZA' }] } }));
}
let sitemap = await read('sitemap.xml');
for (const url of ['/projects/', ...projects.map(route)]) {
  if (!sitemap.includes(`<loc>${site}${url}</loc>`)) sitemap = sitemap.replace('</urlset>', `  <url><loc>${site}${url}</loc><lastmod>2026-10-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>\n</urlset>`);
}
await write('sitemap.xml', sitemap);
console.log(`Generated homepage portfolio, project index, ${projects.length} detail pages and sitemap.`);

// Preserve shared metadata, schema and sitemap after project regeneration.
const {buildSeo}=await import('./build-seo.mjs');await buildSeo();
