/* global window, document, HTMLCanvasElement */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [runtime, mode = 'site', target = 'http://127.0.0.1:3001'] = process.argv.slice(2);
if (!runtime) throw Error('Pass a local playwright-core index.mjs path');
const { chromium } = await import(pathToFileURL(resolve(runtime)).href);
const out = resolve('.cache/release-1-2-4');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const results = [];
try {
  if (mode === 'review') {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(target);
    const select = page.locator('#models');
    assert.equal(await select.locator('option').count(), 3);
    for (let index = 0; index < 3; index++) {
      if (index) await select.selectOption({ index });
      await page
        .locator('#viewer-status')
        .filter({ hasText: 'Drag to rotate.' })
        .waitFor({ timeout: 45000 });
      await page
        .locator('#viewer canvas')
        .screenshot({ path: resolve(out, `review-${index}.png`) });
    }
    assert.deepEqual(errors, []);
    results.push({ check: 'review-models', profiles: 3, errors });
  } else if (mode === 'panel') {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(target + '/panel/');
    await page.locator('#items button').first().click();
    await page.locator('input[name="catalogId"]').waitFor();
    assert.equal(await page.locator('input[name="catalogId"]').inputValue(), 'vf-knit-01');
    assert.equal(await page.locator('.published-size').first().inputValue(), 'm');
    assert.equal(
      await page.locator('.print-materials').first().inputValue(),
      'logo icon, logo text ai',
    );
    assert.ok(
      (await page.locator('#storefront').getAttribute('href')).includes('product=vf-knit-01'),
    );
    await page.screenshot({ path: resolve(out, 'panel.png'), fullPage: true });
    assert.deepEqual(errors, []);
    results.push({ check: 'panel-binding-fields', errors });
  } else {
    const base = target;
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const media = [];
    page.on('request', (request) => {
      if (/\/try-on\/.*\.(glb|webp)/.test(request.url())) media.push(request.url());
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base + '/');
    await page
      .locator('.product-card')
      .filter({ has: page.getByRole('heading', { name: 'Светр із кантом' }) })
      .getByRole('button', { name: 'Светр із кантом', exact: true })
      .click();
    const dialog = page.locator('dialog[open]');
    await dialog.getByRole('button', { name: 'M', exact: true }).click();
    const link = dialog.getByRole('link', { name: /3D/ });
    await link.waitFor();
    assert.equal(
      new URL(await link.getAttribute('href'), base).search,
      '?product=vf-knit-01&size=m&color=cream',
    );
    assert.equal(media.length, 0, 'Card must not download 3D/images');
    await dialog.getByRole('button', { name: 'S', exact: true }).click();
    assert.equal(await dialog.getByRole('link', { name: /3D/ }).count(), 0);
    await dialog.getByRole('button', { name: 'M', exact: true }).click();
    const opened = context.waitForEvent('page');
    await link.click();
    const preview = await opened;
    await preview.waitForLoadState();
    await preview.locator('.fitting-canvas[data-state="ready"] canvas').waitFor({ timeout: 45000 });
    assert.ok((await page.url()).endsWith('/'), 'Store tab remains on catalog');
    assert.equal(
      await dialog.getByRole('button', { name: 'M', exact: true }).getAttribute('aria-pressed'),
      'true',
    );
    await preview.locator('.fitting-tools button').first().click();
    await preview.screenshot({ path: resolve(out, 'site-3d.png'), fullPage: true });
    const selected = preview.locator('select').last();
    await selected.selectOption({ index: 1 });
    await preview.locator('.fitting-canvas[data-state="ready"]').waitFor({ timeout: 45000 });
    await selected.selectOption({ index: 2 });
    await preview.locator('.fitting-canvas[data-state="ready"]').waitFor({ timeout: 45000 });
    await preview.getByRole('button', { name: 'Зображення', exact: true }).click();
    let galleryModels = 0;
    preview.on('request', (request) => {
      if (request.url().endsWith('.glb')) galleryModels++;
    });
    await selected.selectOption({ index: 0 });
    await preview.locator('.fitting-image img').evaluate((img) => img.decode());
    assert.equal(galleryModels, 0, 'Changing figure in Images must not fetch another GLB');
    await preview.getByRole('button', { name: 'Ракурс 180°', exact: true }).click();
    await preview.locator('.fitting-image img').evaluate((img) => img.decode());
    assert.equal(await preview.locator('.fitting-canvas canvas').count(), 0);
    await preview.screenshot({ path: resolve(out, 'site-images.png'), fullPage: true });
    await dialog.getByRole('button', { name: /додати до кошика/i }).click();
    await dialog.getByRole('button', { name: /додано до кошика/i }).waitFor();
    results.push({ check: 'card-new-tab-variants-gallery', errors });
    assert.deepEqual(errors, []);
    await context.close();

    for (const scenario of ['network-failure', 'no-webgl', 'slow-model']) {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        reducedMotion: 'reduce',
      });
      const p = await ctx.newPage();
      const images = [];
      p.on('request', (request) => {
        if (/\/try-on\/.*\.webp/.test(request.url())) images.push(request.url());
      });
      if (scenario === 'no-webgl')
        await p.addInitScript(() => {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return /webgl/.test(type) ? null : original.call(this, type, ...args);
          };
        });
      if (scenario === 'network-failure')
        await p.route('**/*.glb', (route) => route.abort('failed'));
      if (scenario === 'slow-model')
        await p.route('**/*.glb', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 8000));
          await route.continue().catch(() => {});
        });
      await p.goto(base + '/fitting-preview?product=vf-knit-01&size=m&color=cream');
      await p.locator('.fitting-image img').waitFor({ timeout: 15000 });
      await p.locator('.fitting-image img').evaluate((img) => img.decode());
      assert.equal(images.length, 1, 'Initial fallback loads one image');
      if (scenario === 'slow-model') {
        await p.getByRole('button', { name: 'Зображення', exact: true }).click();
      } else {
        await p.locator('.fitting-stage[data-mode="images"]').waitFor({ timeout: 15000 });
        await p.getByRole('button', { name: 'Повторити 3D' }).waitFor();
      }
      await p.getByRole('button', { name: 'Ракурс 90°', exact: true }).click();
      await p.locator('.fitting-image img').evaluate((img) => img.decode());
      assert.equal(images.length, 2, 'Only selected second angle loads');
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        'No mobile overflow',
      );
      assert.equal(
        await p.locator('.fitting-canvas canvas').count(),
        0,
        'Gallery must release GPU canvas',
      );
      await p.screenshot({ path: resolve(out, scenario + '.png'), fullPage: true });
      results.push({ check: scenario, imagesLoaded: images.length });
      await ctx.close();
    }
  }
  await writeFile(resolve(out, mode + '-report.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results));
} finally {
  await browser.close();
}
