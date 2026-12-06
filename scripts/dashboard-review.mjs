import { mkdir, writeFile } from 'node:fs/promises';
import { widthFixture } from '../tests/e2e/width-fixture.js';
import { NOW } from '../tests/fixtures/backup-data.mjs';
import { openBrowser, mockReading } from './visual-review/browser.mjs';

const directory = 'reports/dashboard-redesign/implemented';
const fixture = await widthFixture();
await mkdir(directory, { recursive: true });
const session = await openBrowser();

function sample(view) {
  if (!view.active) return undefined;
  const root = structuredClone(fixture.active);
  root.preferences.language = view.language ?? 'en';
  return root;
}

async function screenshot(view) {
  const context = await session.browser.newContext({ viewport: { width: view.width, height: 900 }, colorScheme: view.theme, serviceWorkers: 'block' });
  await context.route('https://**/*', mockReading);
  await context.addInitScript(({ root, theme }) => {
    if (root) localStorage.setItem('daily:v1', JSON.stringify(root));
    localStorage.setItem('daily:dashboard-theme', theme);
    sessionStorage.setItem('daily:readwise:session:v1', JSON.stringify({ token: 'visual-fixture', accountId: 'visual-fixture-account' }));
  }, { root: sample(view), theme: view.theme });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.setFixedTime(NOW);
  await page.goto(`${session.origin}/daily/#/${view.settings ? 'settings' : ''}`);
  await page.locator(view.settings ? '#dashboard-theme' : '#dashboard').waitFor();
  await page.waitForTimeout(250);
  if (view.menu) await page.getByRole('button', { name: 'Apps', exact: true }).click();
  const file = `${directory}/${view.name}.png`;
  await page.screenshot({ path: file, fullPage: true });
  const measures = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    theme: document.querySelector('.daily-shell').dataset.dashboardTheme,
    order: [...document.querySelectorAll('#dashboard > [data-widget]')].map(node => node.dataset.widget),
    background: getComputedStyle(document.documentElement).backgroundColor,
  }));
  await context.close();
  return { ...view, file, errors, ...measures };
}

const views = [];
for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 900, 1440]) views.push({ name: `active-${theme}-${width}`, theme, width, active: true });
  for (const width of [390, 1440]) views.push({ name: `quiet-${theme}-${width}`, theme, width });
  views.push({ name: `settings-${theme}-390`, theme, width: 390, active: true, settings: true });
  views.push({ name: `spanish-${theme}-390`, theme, width: 390, active: true, language: 'es' });
  views.push({ name: `menu-${theme}-390`, theme, width: 390, active: true, menu: true });
}
views.push({ name: 'settings-spanish-320', theme: 'dark', width: 320, active: true, language: 'es', settings: true });
const records = [];
try {
  for (const view of views) records.push(await screenshot(view));
  await writeFile(`${directory}/evidence.json`, JSON.stringify({ capturedAt: new Date().toISOString(), synthetic: true, records }, null, 2));
  console.log(JSON.stringify({ captures: records.length, errors: records.flatMap(record => record.errors), overflows: records.filter(record => record.overflow) }));
} finally { await session.browser.close(); session.preview.kill(); }
