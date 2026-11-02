import fs from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Supply a local Playwright module path; it is a QA tool, not a storefront dependency.
const { chromium } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : 'playwright'
);

const browser = await chromium.launch({ headless: true, executablePath: process.argv[3] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://127.0.0.1:3001/fitting-preview');
  await page.locator('.fitting-canvas[data-state="ready"]').waitFor({ timeout: 45000 });
  await page.getByLabel('Зріст, см', { exact: true }).fill('178,5');
  await page.getByLabel('Обхват грудей, см', { exact: true }).fill('101');
  await page.getByLabel('Обхват талії, см', { exact: true }).fill('87');
  await page.getByRole('button', { name: 'Ззаду', exact: true }).click();
  await page.getByRole('button', { name: 'English', exact: true }).click();
  if ((await page.getByLabel('Height, cm', { exact: true }).inputValue()) !== '178,5')
    throw Error('Locale reset the input');
  if (
    (await page.getByRole('button', { name: 'Back', exact: true }).getAttribute('aria-pressed')) !==
    'true'
  )
    throw Error('Locale reset the view');
  if (!(await page.getByRole('button', { name: 'Find a mannequin', exact: true }).isDisabled()))
    throw Error('Empty library should be unavailable');
  const output = new URL('./measurements/', import.meta.url);
  await fs.mkdir(output, { recursive: true });
  await page.screenshot({ path: fileURLToPath(new URL('./desktop.png', output)), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Українська', exact: true }).click();
  if (
    await page.evaluate(
      () => globalThis.document.documentElement.scrollWidth > globalThis.innerWidth,
    )
  )
    throw Error('Horizontal overflow');
  await page.getByLabel('Зріст, см', { exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: fileURLToPath(new URL('./mobile.png', output)), fullPage: true });
  if (errors.length) throw Error(errors.join('\n'));
  console.log(
    'Desktop/mobile: sample GLB ready; measurements and camera survive locale change; empty library disabled; no overflow or JS errors.',
  );
} finally {
  await browser.close();
}
