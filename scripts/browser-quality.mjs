import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// QA-only Playwright runtime is supplied explicitly, following existing browser checks.
const runtime = process.argv[2];
if (!runtime) throw new Error('Pass the local playwright-core index.mjs path');
const { chromium } = await import(pathToFileURL(resolve(runtime)).href);
const output = resolve(process.argv[3] ?? '../.runtime/quality-review/browser-after');
await mkdir(output, { recursive: true });
const cwd = fileURLToPath(new URL('..', import.meta.url));
const probe = createServer();
probe.listen(0, '127.0.0.1');
await once(probe, 'listening');
const port = probe.address().port;
await new Promise((resolveClose) => probe.close(resolveClose));
const server = spawn(
  process.execPath,
  [
    'node_modules/vite/bin/vite.js',
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    String(port),
    '--strictPort',
  ],
  { cwd, stdio: ['ignore', 'pipe', 'pipe'] },
);
let diagnostics = '';
server.stdout.on('data', (data) => {
  diagnostics = (diagnostics + data).slice(-2000);
});
server.stderr.on('data', (data) => {
  diagnostics = (diagnostics + data).slice(-2000);
});
const base = `http://127.0.0.1:${port}`;
let browser;
const results = [];
try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(diagnostics);
    try {
      ready = (await fetch(base)).ok;
    } catch {
      /* Wait for our own preview process. */
    }
    if (ready) break;
    await new Promise((wait) => setTimeout(wait, 100));
  }
  assert.ok(ready, diagnostics);
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const count of [4, 100, 1000]) {
    for (const width of [1440, 390]) {
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 844 : 1000 },
        reducedMotion: 'reduce',
      });
      const errors = [];
      const products = Array.from({ length: count }, (_, index) => ({
        id: `fixture-${index}`,
        slug: `fixture-${index}`,
        name: index % 2 ? 'Белая футболка' : 'Чёрная футболка',
        category: 'tees',
        price: 1800 + index,
        color: index % 2 ? 'Белый' : 'Чёрный',
        colorHex: '#222',
        image: '/images/clo/tee-noir-front.webp',
        sizes: index % 2 ? ['S'] : ['S', 'M'],
        description: 'С логотипом',
        composition: '',
        fit: '',
      }));
      await context.route('**/api/products', (route) => route.fulfill({ json: products }));
      await context.route('**/api/store-config', (route) =>
        route.fulfill({ json: { currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 } }),
      );
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(error.message));
      await page.addInitScript(() => {
        globalThis.localStorage.setItem('vf-background-motion-v1', 'off');
        globalThis.qualityMetrics = { cls: 0, events: [], lcp: 0 };
        new PerformanceObserver((list) => {
          for (const item of list.getEntries())
            if (!item.hadRecentInput) globalThis.qualityMetrics.cls += item.value;
        }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((list) => {
          for (const item of list.getEntries())
            if (item.interactionId) globalThis.qualityMetrics.events.push(item.duration);
        }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
        new PerformanceObserver((list) => {
          for (const item of list.getEntries()) globalThis.qualityMetrics.lcp = item.startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      });
      const started = performance.now();
      await page.goto(base);
      await page.getByRole('button', { name: 'Картки' }).click();
      await page
        .locator('.product-card')
        .nth(count - 1)
        .waitFor({ state: 'attached' });
      await page.evaluate(() => globalThis.document.fonts.ready);
      const loadMs = performance.now() - started;
      assert.equal(await page.locator('.product-card').count(), count);
      assert.equal(
        await page.evaluate(
          () => globalThis.document.documentElement.scrollWidth > globalThis.innerWidth,
        ),
        false,
      );
      await page.getByRole('button', { name: /Фільтри/ }).click();
      const size = page.locator('.filter-sizes label').filter({ hasText: /^M$/ });
      const timings = [];
      for (let attempt = 0; attempt < 3; attempt++) {
        const tick = performance.now();
        await size.click();
        await page.waitForFunction(
          (expected) => globalThis.document.querySelectorAll('.product-card').length === expected,
          count / 2,
        );
        timings.push(performance.now() - tick);
        await size.click();
        await page.waitForFunction(
          (expected) => globalThis.document.querySelectorAll('.product-card').length === expected,
          count,
        );
      }
      const cdp = await context.newCDPSession(page);
      await cdp.send('HeapProfiler.collectGarbage');
      const before = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
      // One page/dialog is deliberately reused: its close must finish before reopening.
      for (let attempt = 0; attempt < 5; attempt++) {
        // react-doctor-disable-next-line react-doctor/async-await-in-loop
        await page.locator('.product-image-button').first().click();
        const dialog = page.getByRole('dialog');
        await dialog.waitFor();
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'detached' });
      }
      await cdp.send('HeapProfiler.collectGarbage');
      const metrics = await page.evaluate(() => ({
        ...globalThis.qualityMetrics,
        heap: performance.memory?.usedJSHeapSize ?? null,
        controls: globalThis.document.querySelectorAll('button,input,select').length,
      }));
      await page.screenshot({ path: resolve(output, `catalog-${count}-${width}.png`) });
      assert.deepEqual(errors, []);
      results.push({
        count,
        width,
        loadMs,
        filterRoundTripMs: timings,
        heapBeforeDialogs: before,
        metrics,
        errors,
      });
      await writeFile(
        resolve(output, 'results.json'),
        JSON.stringify(
          {
            generatedAt: new Date().toISOString(),
            browser: await browser.version(),
            notes:
              'Local production preview with isolated API fixtures and shared product images; round-trip timings include automation. These are not field Core Web Vitals.',
            results,
          },
          null,
          2,
        ) + '\n',
      );
      console.log(
        JSON.stringify({
          count,
          width,
          loadMs: Math.round(loadMs),
          filterRoundTripMs: timings.map(Math.round),
          cls: metrics.cls,
          errors: errors.length,
        }),
      );
      await context.close();
    }
  }
} finally {
  if (browser) await browser.close();
  if (server.exitCode === null) {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
}
