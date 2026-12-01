// Browser contract for the optional Motion enhancement. Serve the site locally
// and set MOTION_BASE_URL / MOTION_QA_DIR as needed; no form is submitted.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MOTION_BASE_URL || 'http://127.0.0.1:8765';
const out = process.env.MOTION_QA_DIR;
assert(out, 'Set MOTION_QA_DIR outside the public site');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.PORTFOLIO_BROWSER_CHANNEL ? { channel: process.env.PORTFOLIO_BROWSER_CHANNEL } : {}) });
const result = { layouts: [], checks: [], errors: [] };
async function instrument(page) {
  await page.addInitScript(() => {
    window.motionTestEffects = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.closest?.('.hp2')) window.motionTestEffects.push({ tag: this.tagName, className: this.className, id: this.id });
      return original.apply(this, args);
    };
  });
  page.on('pageerror', error => result.errors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(base) && response.status() >= 400) result.errors.push(`${response.status()} ${response.url()}`);
  });
}
try {
  for (const width of [390, 768, 1440]) for (const theme of ['dark', 'light']) for (const preference of ['reduce', 'no-preference']) {
    const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 1000 }, colorScheme: theme, reducedMotion: preference });
    const page = await context.newPage();
    await instrument(page);
    await page.addInitScript(value => localStorage.setItem('fcg-theme', value), theme);
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('main').getAttribute('data-motion-ready'), 'true');
    const paintOrder = await page.evaluate(() => ({
      paint: (() => { const entry = performance.getEntriesByName('first-contentful-paint')[0]; return entry?.paintTime ?? entry?.startTime; })(),
      enhancement: performance.getEntriesByType('resource').find(entry => entry.name.includes('/assets/homepage-motion.js'))?.startTime
    }));
    assert(paintOrder.paint !== undefined && paintOrder.enhancement >= paintOrder.paint, 'Motion loads after the first content paint');
    await page.evaluate(() => { window.motionTestEffects = []; });
    await page.locator('[data-hero-goto="1"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.getElementById('hero').dataset.slide === '1');
    const effects = await page.evaluate(() => window.motionTestEffects);
    if (preference === 'reduce') assert.equal(effects.length, 0, 'Reduced motion must not animate slide changes');
    else {
      assert(effects.some(effect => effect.tag === 'H1'), 'Heading animates when slide changes');
      assert(effects.some(effect => String(effect.className).includes('hp-hero-picture')), 'Hero image animates');
    }
    assert.equal(await page.locator('[data-hero-play]').getAttribute('aria-label'), 'Play slideshow', 'Manual selection pauses');
    assert.equal(await page.locator('.hp-hero-slide:not([hidden]) a').count(), 2);
    assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
    if (preference === 'reduce') await page.screenshot({ path: `${out}/homepage-${width}-${theme}.png` });
    result.layouts.push({ width, theme, preference, status: 'PASS' });
    await context.close();
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await instrument(page);
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.locator('#hero').hover({ position: { x: 1100, y: 200 } });
  await page.waitForTimeout(100);
  assert.match(await page.locator('.hp-hero-picture.is-active img').getAttribute('style'), /translate3d/, 'Desktop pointer adds image depth');
  const card = page.locator('#services .hp-bento-link').first();
  await card.hover();
  await page.waitForTimeout(300);
  assert.match(await card.evaluate(element => getComputedStyle(element).transform), /matrix\(1, 0, 0, 1, 0, -2\)/);
  await card.focus();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(250);
  assert.match(await card.evaluate(element => getComputedStyle(element).transform), /matrix\(1, 0, 0, 1, 0, -2\)/, 'Keyboard focus survives pointer leave');
  const action = page.locator('#hero .hp-button').first();
  await action.hover();
  await page.mouse.down();
  await page.waitForTimeout(160);
  assert(Math.abs(Number(await action.evaluate(element => getComputedStyle(element).scale)) - .98) < .002, 'Pointer press feedback');
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await page.waitForTimeout(250);
  assert.equal(await action.evaluate(element => getComputedStyle(element).scale), '1', 'Pointer leave releases feedback without activation');
  const control = page.locator('[data-hero-play]');
  await control.focus();
  await page.keyboard.down(' ');
  await page.waitForTimeout(160);
  assert(Math.abs(Number(await control.evaluate(element => getComputedStyle(element).scale)) - .98) < .002, 'Keyboard press feedback');
  await page.keyboard.up(' ');
  await page.waitForTimeout(250);
  assert.equal(await control.evaluate(element => getComputedStyle(element).scale), '1');
  const preview = page.locator('#projects .pf-preview').first();
  const image = preview.locator('img');
  await preview.hover();
  await page.waitForTimeout(350);
  const scale = await image.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).a);
  assert(scale > 1 && scale < 1.05, 'Project preview scales up subtly');
  assert((await page.evaluate(() => window.motionTestEffects)).some(effect => effect.className === 'pf-home-heading'), 'Project section reveal');
  await page.locator('#process').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => window.motionTestEffects.some(effect => effect.className === 'hp-timeline-step'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(100);
  assert.equal(await image.evaluate(element => getComputedStyle(element).transform), 'none', 'Preference change clears completed effects');
  await page.evaluate(() => { window.motionTestEffects = []; });
  await page.locator('[data-hero-goto="2"]').click();
  await page.waitForFunction(() => document.getElementById('hero').dataset.slide === '2');
  assert.equal((await page.evaluate(() => window.motionTestEffects)).length, 0, 'Preference change disables subsequent effects');
  assert.equal(await page.locator('.hp-hero-picture.is-active').evaluate(element => getComputedStyle(element).opacity), '1');
  await context.close();

  const fallback = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  const plain = await fallback.newPage();
  plain.on('pageerror', error => result.errors.push(error.message));
  await plain.route('**/assets/homepage-motion.js*', route => route.abort());
  await plain.goto(base + '/', { waitUntil: 'networkidle' });
  assert.equal(await plain.locator('main').getAttribute('data-motion-ready'), null);
  await plain.locator('[data-hero-goto="1"]').click();
  await plain.waitForFunction(() => document.getElementById('hero').dataset.slide === '1');
  assert(await plain.locator('.hp-hero-slide:not([hidden]) a').first().isVisible());
  await fallback.close();

  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const touchPage = await touch.newPage();
  await instrument(touchPage);
  await touchPage.goto(base + '/', { waitUntil: 'networkidle' });
  await touchPage.locator('[data-hero-play]').tap();
  assert((await touchPage.evaluate(() => window.motionTestEffects)).some(effect => String(effect.className).includes('hp-hero-control')), 'Touch has press feedback without hover');
  await touch.close();

  const noJs = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  await noJsPage.goto(base + '/', { waitUntil: 'networkidle' });
  assert(await noJsPage.locator('#hero h1').isVisible());
  assert(await noJsPage.locator('#services .hp-bento-link').first().isVisible());
  assert(await noJsPage.locator('#projects .pf-preview').first().isVisible());
  assert(await noJsPage.locator('#process .hp-timeline-step').first().isVisible());
  await noJs.close();

  assert.deepEqual(result.errors, []);
  result.checks.push('Motion slide, desktop image depth, service hover/focus handover, project hover and timeline reveal; mouse/keyboard/touch button presses and release; keyboard selection and pause; live reduced-motion change; bundle failure and no-JavaScript fallback; no local errors or horizontal overflow');
  result.status = 'PASS';
  console.log(JSON.stringify({ status: result.status, layouts: result.layouts.length, checks: result.checks }));
} finally {
  await browser.close();
  await writeFile(`${out}/report.json`, JSON.stringify(result, null, 2));
}
