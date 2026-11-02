import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

// QA-only runtime, following measurements-check.mjs; no storefront dependency.
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : 'playwright'
);
const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
const output = new URL('./mascot-motion-v9/', import.meta.url);
const baseUrl = process.argv[4] || 'http://127.0.0.1:3001';
await fs.mkdir(output, { recursive: true });
const results = [];
const errors = [];

async function ready(page) {
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(baseUrl);
  await page.waitForFunction(() => {
    const trigger = globalThis.document.querySelector('.brand-actor-trigger');
    return trigger && !trigger.disabled;
  });
  await page.evaluate(() => globalThis.document.fonts.ready);
}
async function snapshot(page) {
  return page.locator('.brand-actor').evaluate((el) => ({
    sheet: el.dataset.sheet,
    frame: el.dataset.pose,
    travel: el.dataset.travel,
    paused: el.dataset.paused,
    active: el.dataset.active,
    transform: globalThis.getComputedStyle(el).transform,
    flight: !!el.querySelector('.brand-sweater'),
    animations: el.getAnimations({ subtree: true }).map((a) => ({
      name: a.animationName,
      time: a.currentTime,
      state: a.playState,
    })),
  }));
}
async function hidden(page, value) {
  // Simulate the browser visibility signal; inspect real CSS pause/resume.
  // Native background-tab scheduling is covered separately by the component tests.
  await page.evaluate((next) => {
    Object.defineProperty(globalThis.document, 'hidden', { configurable: true, get: () => next });
    globalThis.document.dispatchEvent(new Event('visibilitychange'));
  }, value);
  await page.waitForFunction(
    (next) => globalThis.document.querySelector('.brand-actor').dataset.paused === String(next),
    value,
  );
}

try {
  for (const width of [360, 390, 768, 1280, 1440, 1920]) {
    const context = await browser.newContext({
      viewport: { width, height: width < 768 ? 844 : 900 },
    });
    await context.addInitScript(() =>
      globalThis.localStorage.setItem('vf-background-motion-v1', 'off'),
    );
    const page = await context.newPage();
    await ready(page);
    const geometry = await page.evaluate(() => {
      const doc = globalThis.document;
      const trigger = doc.querySelector('.brand-actor-trigger');
      const rect = trigger.getBoundingClientRect();
      const controls = [
        ...doc.querySelectorAll('.catalog-heading button, .catalog-heading select'),
      ];
      return {
        width: globalThis.innerWidth,
        scrollWidth: doc.documentElement.scrollWidth,
        actors: doc.querySelectorAll('.brand-actor').length,
        footerButtons: doc.querySelectorAll('.brand-motion-settings button').length,
        hit: doc.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === trigger,
        controlsAccessible: controls.every((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(doc.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }),
        artPointerEvents: globalThis.getComputedStyle(doc.querySelector('.brand-actor-track'))
          .pointerEvents,
        artLayer: globalThis.getComputedStyle(doc.querySelector('.brand-actor-track')).zIndex,
        titleLayer: Math.max(
          Number.parseInt(globalThis.getComputedStyle(doc.querySelector('.store-intro')).zIndex) ||
            0,
          Number.parseInt(
            globalThis.getComputedStyle(doc.querySelector('.store-intro-copy')).zIndex,
          ) || 0,
        ),
      };
    });
    assert.equal(geometry.scrollWidth, width, 'Horizontal overflow');
    assert.equal(geometry.actors, 1);
    assert.ok(geometry.footerButtons <= 1, 'Extra footer motion controls returned');
    assert.equal(
      await page.getByRole('button', { name: /Переглянути анімації|Preview animations/ }).count(),
      0,
      'Separate preview button returned',
    );
    assert.equal(geometry.hit, true, `Actor click obstructed at ${width}px`);
    assert.equal(geometry.controlsAccessible, true, `Catalogue controls obstructed at ${width}px`);
    assert.equal(geometry.artPointerEvents, 'none');
    assert.ok(
      Number(geometry.artLayer) < geometry.titleLayer,
      'Actor must stay below collection copy',
    );
    await page.screenshot({ path: fileURLToPath(new URL(`idle-${width}.png`, output)) });
    results.push(geometry);
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    recordVideo: { dir: fileURLToPath(output), size: { width: 390, height: 844 } },
  });
  await context.addInitScript(() =>
    globalThis.localStorage.setItem('vf-background-motion-v1', 'off'),
  );
  const page = await context.newPage();
  await ready(page);
  const trigger = page.getByRole('button', { name: 'Запустити анімацію діда' });
  await trigger.click();
  await page.waitForFunction(
    () => globalThis.document.querySelector('.brand-actor').dataset.travel === 'left',
  );
  await page.waitForTimeout(400);
  const gait = await page.locator('.brand-actor-walk').evaluate((el) => ({
    animation: globalThis.getComputedStyle(el).animationName,
    image: el.style.backgroundImage,
    size: el.style.backgroundSize,
  }));
  assert.equal(gait.animation, 'none', 'Walking must not run an independent CSS frame clock');
  assert.equal(gait.size, '1000% 100%');
  assert.ok(gait.image.includes('walk-v7.webp'));
  await hidden(page, true);
  await page.waitForTimeout(80);
  const frozen = await snapshot(page);
  await page.waitForTimeout(850);
  const still = await snapshot(page);
  assert.deepEqual(still, frozen, 'Real CSS travel/steps must freeze while hidden');
  await hidden(page, false);
  await page.waitForTimeout(300);
  const resumed = await snapshot(page);
  assert.notEqual(resumed.transform, still.transform, 'CSS travel did not resume');
  assert.equal(resumed.travel, 'left');
  await page.waitForFunction(() => {
    const el = globalThis.document.querySelector('.brand-actor');
    return el.dataset.sheet === 'edge' && el.dataset.pose === '4';
  });
  await page.waitForTimeout(350);
  assert.equal(await page.locator('.brand-actor').getAttribute('data-pose'), '4');
  await page.screenshot({ path: fileURLToPath(new URL('wall-contact-390.png', output)) });
  await page.waitForFunction(
    () => globalThis.document.querySelector('.brand-actor').dataset.sheet === 'recover',
  );
  await hidden(page, true);
  const recovery = await snapshot(page);
  assert.equal(recovery.flight, true);
  assert.equal(
    await page
      .locator('.brand-sweater')
      .evaluate((el) => el.getAnimations()[0].effect.getTiming().duration),
    900,
  );
  assert.equal(
    recovery.animations.every((a) => a.state === 'paused'),
    true,
  );
  await page.screenshot({ path: fileURLToPath(new URL('recovery-390.png', output)) });
  await page.waitForTimeout(600);
  const recoveryStill = await snapshot(page);
  assert.equal(recoveryStill.sheet, recovery.sheet);
  assert.equal(recoveryStill.frame, recovery.frame);
  await hidden(page, false);
  await page.waitForFunction(
    () => globalThis.document.querySelector('.brand-actor').dataset.active === 'false',
  );
  assert.equal(await trigger.isEnabled(), true);
  assert.equal(
    await page.evaluate(() => globalThis.localStorage.getItem('vf-background-motion-v1')),
    'off',
  );
  await trigger.focus();
  const pointerFocus = await trigger.evaluate((el) => ({
    visible: el.matches(':focus-visible'),
    outline: globalThis.getComputedStyle(el).outlineStyle,
  }));
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  const keyboardFocus = await trigger.evaluate((el) => ({
    focused: globalThis.document.activeElement === el,
    visible: el.matches(':focus-visible'),
    outline: globalThis.getComputedStyle(el).outlineStyle,
  }));
  assert.equal(keyboardFocus.focused, true);
  assert.equal(keyboardFocus.visible, true);
  assert.notEqual(
    await trigger.evaluate((el) => globalThis.getComputedStyle(el).outlineStyle),
    'none',
  );
  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => globalThis.document.querySelector('.brand-actor').dataset.active === 'true',
  );
  await context.close();
  const video = await page.video().path();
  await fs.rename(video, new URL('phone-paused-qa.webm', output));
  // Clean recordings contain no injected visibility pauses or altered timing.
  for (const width of [390, 1440]) {
    const clean = await browser.newContext({
      viewport: { width, height: width < 768 ? 844 : 900 },
      recordVideo: { dir: fileURLToPath(output), size: { width, height: width < 768 ? 844 : 900 } },
    });
    await clean.addInitScript(() =>
      globalThis.localStorage.setItem('vf-background-motion-v1', 'off'),
    );
    const recording = await clean.newPage();
    await ready(recording);
    await recording.getByRole('button', { name: 'Запустити анімацію діда' }).click();
    await recording.waitForFunction(
      () => globalThis.document.querySelector('.brand-actor').dataset.active === 'true',
    );
    await recording.waitForFunction(
      () => globalThis.document.querySelector('.brand-actor').dataset.active === 'false',
      {},
      { timeout: 45000 },
    );
    await clean.close();
    await fs.rename(await recording.video().path(), new URL(`clean-cycle-${width}.webm`, output));
  }
  assert.deepEqual(errors, [], 'Browser runtime errors');
  await fs.writeFile(
    new URL('results.json', output),
    JSON.stringify(
      { results, frozen, resumed, recovery, pointerFocus, keyboardFocus, errors },
      null,
      2,
    ),
  );
  console.log(
    'Six viewport checks, real pointer/keyboard start, CSS pause/resume and recovery/flight passed.',
  );
} finally {
  await browser.close();
}
