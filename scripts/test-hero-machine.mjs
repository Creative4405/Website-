import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const AxeBuilder = require(process.env.AXE_MODULE || '@axe-core/playwright').default;
const base = process.env.MACHINE_BASE_URL || 'http://127.0.0.1:8877';
const out = process.env.MACHINE_QA_DIR;
assert(out, 'Set MACHINE_QA_DIR outside the public site');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const report = { layouts: [], checks: [], errors: [], accessibility: [] };
const state = page => page.evaluate(() => window.FCGHeroMachineDebug.getState());
async function ready(page) {
  page.on('pageerror', error => report.errors.push(error.message));
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('[data-fcg-machine] canvas').count(), 0);
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').some(entry => entry.name.includes('/assets/hero-machine.js'))), false, 'No Three.js download before activation');
}
async function open(page) {
  await page.locator('[data-machine-open]').click();
  await page.waitForFunction(() => document.getElementById('hero').dataset.machine === 'ready', null, { timeout: 60000 });
  await page.waitForTimeout(500);
}
try {
  for (const width of [390, 768, 1440]) for (const theme of ['dark', 'light']) for (const reducedMotion of ['reduce', 'no-preference']) {
    const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 1000 }, colorScheme: theme, reducedMotion });
    const page = await context.newPage();
    await page.addInitScript(t => localStorage.setItem('fcg-theme', t), theme);
    await ready(page);
    await open(page);
    assert.equal((await state(page)).playing, false, 'No continuous autoplay');
    const frames = (await state(page)).frames;
    await page.waitForTimeout(350);
    assert.equal((await state(page)).frames, frames, 'Idle scene has no render loop');
    assert.equal((await state(page)).pendingFrame, false);
    assert.equal(await page.locator('[data-fcg-machine] canvas').count(), 1);
    assert(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
    await page.locator('.fcg-machine-tools summary').click();
    const panel = await page.locator('.fcg-machine-options').boundingBox();
    assert(panel.x >= -1 && panel.x + panel.width <= width + 1, 'Controls fit the viewport');
    await page.locator('[data-machine-mode]').selectOption('cutaway');
    await page.waitForFunction(() => Math.abs(window.FCGHeroMachineDebug.getState().cutHeight - .99) < .02);
    await page.locator('[data-machine-camera]').selectOption('side');
    assert.equal((await state(page)).camera, 'side');
    await page.locator('[data-machine-station]').selectOption('storefront');
    assert.equal((await state(page)).selected, 'storefront');
    assert.equal((await state(page)).camera, 'station');
    await page.locator('[data-machine-camera]').selectOption('overview');
    await page.locator('[data-machine-mode]').selectOption('assembled');
    if (reducedMotion === 'reduce') {
      assert(await page.locator('[data-machine-play]').isDisabled());
      assert.equal(await page.evaluate(() => window.FCGHeroMachine.play()), false);
      const scan = await new AxeBuilder({ page }).include('#hero').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      assert.deepEqual(scan.violations, []);
      report.accessibility.push({ width, theme, violations: [] });
    }
    await page.locator('.fcg-machine-tools summary').click();
    await page.waitForFunction(() => !window.FCGHeroMachineDebug.getState().pendingFrame);
    if (reducedMotion === 'reduce') {
      await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
      await page.screenshot({ path: `${out}/hero-${width}-${theme}.png` });
      await page.locator('#hero').screenshot({ path: `${out}/hero-full-${width}-${theme}.png` });
    }
    await page.locator('[data-hero-goto="1"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.getElementById('hero').dataset.slide === '1');
    assert.equal(await page.locator('.hp-hero-slide:not([hidden]) a').first().getAttribute('href'), '/services/website-development/');
    await page.locator('[data-machine-open]').focus();
    await page.keyboard.press(' ');
    assert.equal(await page.locator('[data-machine-open]').getAttribute('aria-expanded'), 'false');
    await page.keyboard.press(' ');
    assert.equal(await page.locator('[data-fcg-machine] canvas').count(), 1, 'Reopen reuses the scene');
    report.layouts.push({ width, theme, reducedMotion, status: 'PASS' });
    await context.close();
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await ready(page);
  await open(page);
  await page.locator('.fcg-machine-tools summary').click();
  for (const mode of ['stations', 'order', 'assembled']) {
    await page.locator('[data-machine-mode]').selectOption(mode);
    assert.equal((await state(page)).mode, mode);
  }
  for (const camera of ['top', 'station', 'flight', 'overview']) {
    if (camera === 'top') await page.evaluate(() => window.FCGHeroMachine.pause());
    await page.locator('[data-machine-camera]').selectOption(camera);
    assert.equal((await state(page)).camera, camera);
    if (camera === 'top') {
      await page.waitForFunction(() => !window.FCGHeroMachineDebug.getState().pendingFrame);
    }
  }
  await page.locator('.fcg-machine-tools summary').click();
  if (!(await state(page)).playing) await page.locator('[data-machine-play]').click();
  await page.waitForTimeout(200);
  const before = (await state(page)).time;
  await page.waitForTimeout(200);
  assert((await state(page)).time > before, 'Explicit animation advances simulation');
  await page.locator('[data-hero-play]').click();
  assert.equal((await state(page)).playing, false, 'Existing hero pause also stops 3D');
  await page.locator('[data-machine-play]').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(400);
  assert.equal((await state(page)).playing, false);
  assert.equal((await state(page)).pendingFrame, false, 'Reduced-motion change stops frame scheduling');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('[data-machine-play]').click();
  await page.locator('#services').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  assert.equal((await state(page)).visible, false);
  const offscreen = (await state(page)).frames;
  await page.waitForTimeout(350);
  assert.equal((await state(page)).frames, offscreen, 'Offscreen scene does not render');
  await context.close();

  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const tp = await touch.newPage();
  await ready(tp);
  await open(tp);
  assert.equal(await tp.locator('[data-fcg-machine] canvas').evaluate(canvas => getComputedStyle(canvas).touchAction), 'pan-y');
  await tp.locator('[data-fcg-machine]').scrollIntoViewIfNeeded();
  const box = await tp.locator('[data-fcg-machine] canvas').boundingBox();
  const y = await tp.evaluate(() => scrollY);
  const cdp = await touch.newCDPSession(tp);
  const x = Math.round(box.x + box.width / 2), startY = Math.round(Math.min(650, box.y + box.height * .75));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: startY }] });
  for (let step = 1; step <= 10; step++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: startY - step * 20 }] });
    await tp.waitForTimeout(20);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await tp.waitForTimeout(300);
  assert(await tp.evaluate(previous => scrollY > previous, y), 'Touch scroll over the canvas scrolls the page');
  await touch.close();

  const race = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const racePage = await race.newPage();
  let release, downloads = 0;
  const gate = new Promise(resolve => { release = resolve; });
  await racePage.route('**/assets/hero-machine.js*', async route => { downloads++; await gate; await route.continue(); });
  await ready(racePage);
  await racePage.locator('[data-machine-open]').click();
  await racePage.locator('[data-machine-open]').click();
  await racePage.locator('[data-machine-open]').click();
  release();
  await racePage.waitForFunction(() => document.getElementById('hero').dataset.machine === 'ready');
  assert.equal(downloads, 1, 'Rapid toggle reuses one pending download');
  assert.equal(await racePage.locator('[data-fcg-machine] canvas').count(), 1, 'Rapid toggle mounts one scene');
  await race.close();

  const recovery = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const recoveryPage = await recovery.newPage();
  await ready(recoveryPage);
  await open(recoveryPage);
  await recoveryPage.evaluate(() => {
    window.testGraphicsContext = document.querySelector('[data-fcg-machine] canvas').getContext('webgl2').getExtension('WEBGL_lose_context');
    window.testGraphicsContext.loseContext();
  });
  await recoveryPage.waitForFunction(() => document.querySelector('[data-machine-open]').disabled);
  assert.equal(await recoveryPage.locator('[data-fcg-machine]').isVisible(), false, 'Context loss restores photography');
  assert(await recoveryPage.locator('#hero h1').isVisible());
  await recoveryPage.evaluate(() => window.testGraphicsContext.restoreContext());
  await recoveryPage.waitForFunction(() => !document.querySelector('[data-machine-open]').disabled);
  await open(recoveryPage);
  assert.equal(await recoveryPage.locator('[data-fcg-machine] canvas').count(), 1, 'Context restoration reuses one scene');
  await recovery.close();

  for (const failure of ['bundle', 'webgl', 'no-js']) {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: failure !== 'no-js' });
    const p = await c.newPage();
    if (failure === 'bundle') await p.route('**/assets/hero-machine.js*', route => route.abort());
    if (failure === 'webgl') await p.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) { return type.startsWith('webgl') ? null : getContext.call(this, type, ...args); };
    });
    p.on('pageerror', error => report.errors.push(error.message));
    await p.goto(base + '/', { waitUntil: 'networkidle' });
    if (failure !== 'no-js') {
      await p.locator('[data-machine-open]').click();
      await p.waitForFunction(() => document.querySelector('[data-machine-status]').textContent.includes('unavailable'));
      assert.equal(await p.locator('[data-machine-open]').getAttribute('aria-expanded'), 'false');
      await p.locator('[data-hero-goto="1"]').click();
      await p.waitForFunction(() => document.getElementById('hero').dataset.slide === '1');
    }
    assert(await p.locator('#hero h1').isVisible());
    assert(await p.locator('.hp-hero-slide:not([hidden]) a').first().isVisible());
    assert.equal(await p.locator('[data-fcg-machine]').isVisible(), false);
    await c.close();
  }
  assert.deepEqual(report.errors, []);
  report.checks.push('No eager Three.js/GPU work; 12 viewport/theme/motion cases; 6 axe scans; native mode/camera/station controls; keyboard toggle; idle and offscreen rendering stop; existing pause and slide links; live reduced motion; real touch scrolling; rapid-toggle race; WebGL loss/restoration and network/no-JavaScript fallbacks');
  report.status = 'PASS';
  console.log(JSON.stringify({ status: report.status, layouts: report.layouts.length, accessibility: report.accessibility.length, checks: report.checks }));
} finally {
  await browser.close();
  await writeFile(`${out}/report.json`, JSON.stringify(report, null, 2));
}
