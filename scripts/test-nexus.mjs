import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const AxeBuilder = require(process.env.AXE_MODULE || '@axe-core/playwright').default;
const base = process.env.NEXUS_BASE_URL || 'http://127.0.0.1:8877';
const out = process.env.NEXUS_QA_DIR; assert(out, 'Set NEXUS_QA_DIR outside the public site');
await mkdir(out, { recursive: true });
const slides = JSON.parse(await readFile(new URL('../src/hero-slides.json', import.meta.url), 'utf8'));
const browser = await chromium.launch({ headless: true });
const report = { layouts: [], accessibility: [], checks: [], errors: [] };
const names = ['system', 'digital', 'security', 'infrastructure', 'cloud'];
const observe = page => {
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`); });
};
try {
  for (const width of [320, 390, 768, 1024, 1440, 1920]) for (const theme of ['dark', 'light']) {
    const context = await browser.newContext({ viewport: { width, height: width <= 390 ? 844 : 1000 }, colorScheme: theme, reducedMotion: 'reduce' });
    const page = await context.newPage(); observe(page);
    await page.addInitScript(t => localStorage.setItem('fcg-theme', t), theme);
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('[data-fcg-machine] canvas').count(), 0);
    assert(!await page.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('/assets/hero-machine.js') || r.name.includes('/assets/hero/'))), 'No WebGL bundle or hidden photography downloads on first paint');
    assert(await page.locator('[data-hero-poster]').evaluate(image => image.complete && image.naturalWidth > 0));
    const initial = await page.locator('#hero').boundingBox();
    for (let index = 0; index < slides.length; index++) {
      await page.locator(`[data-hero-goto="${index}"]`).focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(i => document.getElementById('hero').dataset.slide === String(i), index);
      assert.equal((await page.locator('#hero h1').innerText()).replace(/\s+/g, ' ').trim(), slides[index].headline);
      const panel = page.locator('.hp-hero-slide:not([hidden])');
      assert.deepEqual(await panel.locator('a').evaluateAll(a => a.map(e => e.getAttribute('href'))), slides[index].ctas.map(a => a.href));
      assert.equal(await page.locator('.hp-hero-slide[hidden][inert]').count(), 4);
      assert.match(await page.locator('[data-hero-poster]').evaluate(image => image.currentSrc), new RegExp(names[index]));
      assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
      const box = await page.locator('#hero').boundingBox();
      assert(Math.abs(box.height - initial.height) < 2, `Stable five-slide geometry at ${width}/${theme}`);
    }
    await page.keyboard.press('Home');
    await page.waitForFunction(() => document.getElementById('hero').dataset.slide === '0');
    if ([390, 1440].includes(width)) {
      const scan = await new AxeBuilder({ page }).include('main').include('footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      assert.deepEqual(scan.violations, [], JSON.stringify(scan.violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))));
      report.accessibility.push({ width, theme, violations: [] });
    }
    report.layouts.push({ width, theme, slides: 5, status: 'PASS' });
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
  const page = await context.newPage(); observe(page);
  await page.clock.install();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.mouse.move(0, 0);
  await page.waitForFunction(() => document.getElementById('hero').dataset.autoplay === 'playing');
  await page.clock.fastForward(7100);
  await page.waitForFunction(() => document.getElementById('hero').dataset.slide === '1');
  await page.locator('[data-hero-next]').click();
  await page.waitForFunction(() => document.getElementById('hero').dataset.slide === '2');
  await page.clock.fastForward(15000);
  assert.equal(await page.locator('#hero').getAttribute('data-slide'), '2', 'Manual selection stays paused');
  await page.locator('[data-hero-goto="2"]').focus(); await page.keyboard.press('End');
  await page.waitForFunction(() => document.getElementById('hero').dataset.slide === '4');
  await context.close();

  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const np = await plain.newPage(); await np.goto(base + '/');
  assert(await np.locator('#hero h1').isVisible());
  assert(await np.locator('[data-hero-poster]').isVisible());
  assert.equal(await np.locator('[data-machine-open]').isVisible(), false);
  await np.locator('#quote-form summary').click(); assert(await np.locator('#cf').isVisible());
  await plain.close();
  assert.deepEqual(report.errors, []);
  report.checks.push('60 slide/viewport/theme combinations; 4 main/footer axe scans; original CTA destinations; immediate responsive 3D posters; no hidden photography or eager WebGL download; stable slide geometry; keyboard Home/End/Enter; autoplay and persistent manual pause; no-JavaScript 3D visual and quotation form');
  report.status = 'PASS'; console.log(JSON.stringify({ status: report.status, layouts: report.layouts.length, accessibility: report.accessibility.length }));
} finally { await browser.close(); await writeFile(`${out}/report.json`, JSON.stringify(report, null, 2)); }
