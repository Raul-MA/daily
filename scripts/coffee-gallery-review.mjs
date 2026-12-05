import { mkdir, writeFile } from 'node:fs/promises';
import { openBrowser } from './visual-review/browser.mjs';
import { seedStorage, emptyData, bean, entry } from '../modules/coffee/e2e/helpers.js';

const directory = process.argv[2] ?? 'reports/coffee-gallery-review';
await mkdir(directory, { recursive: true });
console.log('Starting Coffee visual review');
const session = await openBrowser();
console.log('Browser and preview ready');
const context = await session.browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

async function capture(name) {
  console.log(`Capturing ${name}`);
  await page.screenshot({ path: `${directory}/${name}.png`, fullPage: true });
  const state = await page.evaluate(() => ({
    width: innerWidth, overflow: document.documentElement.scrollWidth - innerWidth,
    background: getComputedStyle(document.querySelector('[data-module=coffee]')).backgroundColor,
    sidebar: getComputedStyle(document.querySelector('.shell-sidebar')).backgroundColor,
    fonts: getComputedStyle(document.querySelector('[data-module=coffee]')).fontFamily,
  }));
  return { name, ...state };
}

async function visit(route) {
  console.log(`Opening coffee${route}`);
  await page.goto(`${session.origin}/daily/#/coffee${route}`);
  await page.locator('[data-module=coffee] h1').waitFor();
}

async function screenshots() {
  const records = [];
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await visit('');
    await page.locator('#beanSearch').fill('House / First Dial-In');
    await page.locator('#beanSearch').dispatchEvent('change');
    await page.locator('#doseG').fill('18');
    await page.locator('#yieldValue').fill('36');
    if (directory.includes('equipment')) await page.locator('.equipment-log > summary').click();
    records.push(await capture(`log-${width}`));
    if (width === 390) {
      await page.getByRole('button', { name: 'Apps', exact: true }).click();
      records.push(await capture('daily-menu-390'));
      await page.keyboard.press('Escape');
    }
    await visit('/history');
    records.push(await capture(`history-${width}`));
    await visit('/settings');
    records.push(await capture(`settings-${width}`));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await visit('');
  records.push(await capture('log-dark-390'));
  await page.getByRole('button', { name: 'Español', exact: true }).click();
  records.push(await capture('log-spanish-dark-390'));
  await writeFile(`${directory}/evidence.json`, JSON.stringify({ errors, records }, null, 2));
  console.log(JSON.stringify({ errors, screenshots: records.length, overflows: records.filter(record => record.overflow > 0) }));
}

try {
  await visit('');
  await seedStorage(page, emptyData({ beanPresets: [bean()], entries: [entry(), entry({ id: 'second', meta: { brewedAt: '2026-01-01T09:00:00.000Z' }, taste: { overallScore: 7, tastingNotes: 'Chocolate' } })] }), 'gallery');
  await page.reload();
  await screenshots();
} finally {
  await session.browser.close();
  session.preview.kill();
}
