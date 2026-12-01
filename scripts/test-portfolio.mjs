// Browser QA uses an existing Playwright installation; no production dependency.
// Set PLAYWRIGHT_MODULE to its package directory and PORTFOLIO_QA_DIR outside the web root.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.PORTFOLIO_BASE_URL || 'http://127.0.0.1:8765';
const output = process.env.PORTFOLIO_QA_DIR;
assert(output, 'Set PORTFOLIO_QA_DIR to a local report directory');
await mkdir(output, { recursive: true });
const { projects } = JSON.parse(await readFile(new URL('../src/projects.json', import.meta.url), 'utf8'));
const routes = ['/projects/', ...projects.map(p => `/projects/${p.slug}/`)];
const browser = await chromium.launch({ headless: true, ...(process.env.PORTFOLIO_BROWSER_CHANNEL ? { channel: process.env.PORTFOLIO_BROWSER_CHANNEL } : {}) });
const report = { browser: await browser.version(), layouts: [], interactions: [], errors: [], accessibility: [] };
const context = await browser.newContext({ colorScheme: 'dark', reducedMotion: 'reduce' });
const page = await context.newPage();
page.on('pageerror', e => report.errors.push(e.message));
page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`); });
async function loadImages() {
  await page.evaluate(async () => {
    const images = [...document.querySelectorAll('.pf-scope img')];
    await Promise.all(images.map(img => { img.loading = 'eager'; return img.decode().catch(() => {}); }));
    await document.fonts.ready;
  });
}
try {
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 760 ? 844 : 1000 });
    for (const route of routes) {
      assert.equal((await page.goto(base + route, { waitUntil: 'networkidle' })).status(), 200);
      await loadImages();
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        broken: [...document.querySelectorAll('.pf-scope img')].filter(img => !img.complete || !img.naturalWidth).map(img => img.src),
        overflowing: [...document.querySelectorAll('.pf-scope main,.pf-container,.pf-card,.pf-facts')].filter(el => el.getBoundingClientRect().right > innerWidth + 1).length
      }));
      assert(!state.overflow && !state.overflowing, `${width} ${route}: overflow`);
      assert.deepEqual(state.broken, [], `${route}: image loading`);
      report.layouts.push({ width, route, ...state });
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + '/projects/', { waitUntil: 'networkidle' });
  const expected = { 'All Projects': 6, 'Website Development': 6, 'E-Commerce': 1, 'Corporate Websites': 2, 'Security Websites': 2, 'Cloud Platforms': 1 };
  for (const [name, count] of Object.entries(expected)) {
    await page.getByRole('button', { name, exact: true }).click();
    assert.equal(await page.locator('#project-grid .pf-card:visible').count(), count);
    assert.equal(await page.getByRole('button', { name, exact: true }).getAttribute('aria-pressed'), 'true');
  }
  await page.getByRole('button', { name: 'All Projects', exact: true }).focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#project-grid .pf-card:visible').count(), 6);
  for (const p of projects) {
    const card = page.locator(`[data-project-category]`).filter({ has: page.locator(`h3 a[href="/projects/${p.slug}/"]`) });
    assert.equal(await card.getByRole('link', { name: 'View Project', exact: false }).getAttribute('href'), `/projects/${p.slug}/`);
    assert.equal(await card.locator('.pf-live').getAttribute('href'), p.websiteUrl);
  }
  report.interactions.push('All category filters, counts, keyboard activation and six card actions');
  await loadImages();
  await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0); });
  await page.screenshot({ path: path.join(output, 'projects-desktop.png'), fullPage: true });
  await page.screenshot({ path: path.join(output, 'projects-desktop-viewport.png') });
  await page.locator('#theme-toggle').click();
  assert(await page.locator('html').evaluate(el => el.classList.contains('light')));
  await page.screenshot({ path: path.join(output, 'projects-light.png') });
  await page.locator('#theme-toggle').click();
  report.interactions.push('Theme switching');
  for (const p of projects) {
    await page.goto(base + `/projects/${p.slug}/`, { waitUntil: 'networkidle' });
    const opener = page.locator('.pf-case-preview');
    await opener.click();
    assert(await page.locator('dialog').evaluate(el => el.open));
    assert.equal(await page.locator('[data-position]').innerText(), `1 / ${p.galleryImages.length}`);
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('[data-position]').innerText(), `${p.galleryImages.length > 1 ? 2 : 1} / ${p.galleryImages.length}`);
    await page.keyboard.press('Tab');
    assert(await page.evaluate(() => document.querySelector('dialog').contains(document.activeElement)));
    await page.keyboard.press('Escape');
    assert(!(await page.locator('dialog').evaluate(el => el.open)));
    assert(await opener.evaluate(el => el === document.activeElement));
  }
  report.interactions.push('Six galleries, arrow navigation, focus containment, Escape, focus restoration');
  await page.goto(base + '/projects/cm-alarm-security/', { waitUntil: 'networkidle' });
  await loadImages();
  await page.screenshot({ path: path.join(output, 'case-study-desktop.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(output, 'case-study-mobile.png'), fullPage: true });
  await page.goto(base + '/projects/', { waitUntil: 'networkidle' });
  await loadImages();
  await page.screenshot({ path: path.join(output, 'projects-mobile.png'), fullPage: true });
  await page.locator('#hbg').click();
  assert.equal(await page.locator('#hbg').getAttribute('aria-expanded'), 'true');
  await page.locator('#drawer a[href="/projects/"]').click();
  await page.waitForURL(base + '/projects/');
  assert.equal(await page.locator('#hbg').getAttribute('aria-expanded'), 'false');
  report.interactions.push('Mobile menu and Projects navigation');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('.fcg-nav-toggle[aria-controls="nav-services"]').focus();
  await page.keyboard.press('ArrowDown');
  assert(await page.locator('#nav-services').evaluate(el => el.contains(document.activeElement)));
  report.interactions.push('Keyboard package dropdown');
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await loadImages();
  await page.locator('#projects').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('#projects .pf-card').count(), 4);
  await page.locator('#projects').screenshot({ path: path.join(output, 'homepage-portfolio.png') });
  assert(await page.locator('#quote-form').count());
  assert.equal(await page.locator('#nav a[href="/portal/"]').count(), 1);
  await page.locator('#projects .pf-button').first().click();
  await page.waitForURL(base + '/projects/cm-alarm-security/');
  report.interactions.push('Homepage cards navigate to case studies; quote form and portal links present');
  const noJS = await browser.newContext({ javaScriptEnabled: false });
  const plain = await noJS.newPage();
  await plain.goto(base + '/projects/');
  assert.equal(await plain.locator('#project-grid .pf-card').count(), 6);
  assert(!(await plain.locator('.pf-filters').isVisible()));
  await plain.goto(base + '/projects/cm-alarm-security/');
  assert.equal(await plain.locator('h1').count(), 1);
  await noJS.close();
  report.interactions.push('No-JavaScript project content, links and hidden inactive filters');
  if (process.env.AXE_MODULE) {
    const { default: AxeBuilder } = require(process.env.AXE_MODULE);
    for (const [route, theme, width] of [['/projects/', 'dark', 1440], ['/projects/', 'light', 390], ['/projects/cm-alarm-security/', 'dark', 390], ['/projects/muhluri-bee-holdings/', 'light', 1440]]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.evaluate(theme => localStorage.setItem('fcg-theme', theme), theme);
      await page.goto(base + route, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page }).include('.pf-scope').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      report.accessibility.push({ route, theme, width, violations: results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => n.target) })) });
    }
    assert(report.accessibility.every(a => a.violations.length === 0), 'Accessibility violations; see report');
  }
  assert.deepEqual(report.errors, [], 'Browser/HTTP errors');
  console.log(`PASS: ${report.layouts.length} responsive page checks; ${report.interactions.length} interaction groups; ${report.accessibility.length} accessibility audits.`);
} finally {
  await writeFile(path.join(output, 'browser-report.json'), JSON.stringify(report, null, 2));
  await browser.close();
}
