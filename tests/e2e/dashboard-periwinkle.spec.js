import { test, expect } from '@playwright/test';

async function seed(page, options = {}) {
  await page.addInitScript(options => {
    if (localStorage.getItem('daily:v1')) return;
    const now = Date.now();
    const activity = { id: 'focus', kind: 'countdown', label: 'Focus 🌱', reference: 'focus', durationMs: 1500000, status: options.paused ? 'paused' : 'running', startedAt: now - 60000, resumedAt: options.paused ? null : now - 60000, elapsedMs: 0, updatedAt: now - 60000 };
    const plant = { id: 'fern', name: 'My fern', dateAdded: '2026-01-01T12:00:00Z', schedule: { wateringIntervalDays: 7 }, careLog: [{ id: 'water', type: 'watering', date: '2026-01-02T12:00:00Z', note: '' }] };
    const modules = {};
    if (options.active) modules.activities = { version: 1, data: [activity] };
    if (options.due) modules.plants = { version: 1, data: { plants: [plant], things: { enabled: false, project: '' }, backup: { lastExportAt: null, changesSinceExport: 0, lastReminderAt: null }, storage: { persistenceRequested: false, persistent: false, checkedAt: null } } };
    const widgets = options.widgets ?? ['reader', 'quick', 'piano', 'plants', 'activities', 'review'];
    localStorage.setItem('daily:v1', JSON.stringify({ version: 1, preferences: { language: 'en', widgets, quickActions: ['coffee', 'countdown'] }, modules }));
  }, options);
  await page.goto('/daily/#/');
  await expect(page.locator('#dashboard')).toBeVisible();
}

async function showHome(page) {
  await page.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page.locator('#dashboard')).toBeVisible();
}

async function chooseTheme(page, theme) {
  await page.goto('/daily/#/settings');
  await page.getByRole('combobox', { name: 'Dashboard theme', exact: true }).selectOption(theme);
  await showHome(page);
}

const order = page => page.locator('#dashboard > [data-widget]').evaluateAll(nodes => nodes.map(node => node.dataset.widget));
const raw = page => page.evaluate(() => localStorage.getItem('daily:v1'));

test('running and due care lead while saved secondary order and data remain unchanged', async ({ page }) => {
  await seed(page, { active: true, due: true });
  const before = await raw(page);
  expect(await order(page)).toEqual(['activities', 'plants', 'reader', 'quick', 'piano', 'review']);
  await expect(page.locator('[data-widget="activities"] [data-activity-time]')).toBeVisible();
  await page.waitForTimeout(1100);
  expect(await raw(page)).toBe(before);
  await page.reload();
  expect(await order(page)).toEqual(['activities', 'plants', 'reader', 'quick', 'piano', 'review']);
});

test('quiet days promote shortcuts, due-only days promote care, and removed widgets stay removed', async ({ page }) => {
  await seed(page);
  expect((await order(page))[0]).toBe('quick');
  await expect(page.getByRole('link', { name: 'Log coffee', exact: true })).toBeVisible();
  await page.evaluate(() => {
    const root = JSON.parse(localStorage.getItem('daily:v1'));
    root.preferences.widgets = ['reader', 'piano'];
    localStorage.setItem('daily:v1', JSON.stringify(root));
  });
  await page.reload();
  expect(await order(page)).toEqual(['reader', 'piano']);
});

test('paused sessions remain primary and due care links never complete care', async ({ page }) => {
  await seed(page, { active: true, paused: true, due: true });
  const before = await raw(page);
  expect((await order(page)).slice(0, 2)).toEqual(['activities', 'plants']);
  await expect(page.locator('[data-widget="activities"]')).toContainText('Paused');
  await page.locator('[data-widget="plants"] .task-table a').first().click();
  await expect(page.locator('[data-module="plants"]')).toBeVisible();
  expect(await raw(page)).toBe(before);
});

test('dashboard follows system dark mode and remembers its own explicit theme without changing apps', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await seed(page);
  const before = await raw(page);
  await expect(page.locator('.daily-shell')).toHaveAttribute('data-dashboard-theme', 'dark');
  await page.goto('/daily/#/settings');
  const theme = page.getByRole('combobox', { name: 'Dashboard theme', exact: true });
  await theme.selectOption('light');
  await showHome(page);
  await expect(page.locator('.daily-shell')).toHaveAttribute('data-dashboard-theme', 'light');
  await page.reload();
  await page.goto('/daily/#/settings');
  await expect(theme).toHaveValue('light');
  await theme.selectOption('dark');
  await page.goto('/daily/#/coffee');
  await expect(page.locator('.daily-shell')).not.toHaveAttribute('data-dashboard-theme', 'dark');
  await expect(page.getByRole('combobox', { name: 'Dashboard theme', exact: true })).toHaveCount(0);
  await expect(page.locator('[data-module="coffee"]')).toBeVisible();
  await page.goto('/daily/#/');
  await expect(page.locator('.daily-shell')).toHaveAttribute('data-dashboard-theme', 'dark');
  expect(await raw(page)).toBe(before);
  await page.goto('/daily/#/settings');
  await theme.selectOption('system');
  await showHome(page);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('.daily-shell')).toHaveAttribute('data-dashboard-theme', 'light');
});

test('theme save failure keeps the selected appearance usable and reports that it was not remembered', async ({ page }) => {
  await seed(page);
  await page.goto('/daily/#/settings');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'daily:dashboard-theme') throw new DOMException('Storage full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.getByRole('combobox', { name: 'Dashboard theme', exact: true }).selectOption('dark');
  await expect(page.getByRole('status').filter({ hasText: 'could not be remembered' })).toBeVisible();
  await showHome(page);
  await expect(page.locator('.daily-shell')).toHaveAttribute('data-dashboard-theme', 'dark');
});

test('phone layouts, Spanish, keyboard focus and light/dark navigation remain usable', async ({ page }, testInfo) => {
  await seed(page, { active: true });
  for (const theme of ['light', 'dark']) {
    await chooseTheme(page, theme);
    for (const width of [320, 390, 900, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect(page.locator('[data-widget="activities"]')).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath(`dashboard-${theme}-${width}.png`), fullPage: true });
    }
  }
  await page.locator('#dashboard .card-heading-link').first().focus();
  await expect(page.locator('#dashboard .card-heading-link').first()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#dashboard .activity-link').first()).toBeFocused();
  await page.getByRole('button', { name: 'Español', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Hoy', exact: true })).toBeVisible();
  await expect(page.locator('[data-widget="activities"]')).toContainText('Focus 🌱');
  await page.goto('/daily/#/settings');
  await expect(page.getByRole('combobox', { name: 'Tema del panel', exact: true })).toHaveValue('dark');
});

test('due care leads without a running session and respects removal of the care widget', async ({ page }) => {
  await seed(page, { due: true });
  const before = await raw(page);
  expect((await order(page))[0]).toBe('plants');
  await expect(page.locator('[data-widget="plants"] .task-table a')).not.toHaveCount(0);
  await page.evaluate(() => {
    const root = JSON.parse(localStorage.getItem('daily:v1'));
    root.preferences.widgets = root.preferences.widgets.filter(id => id !== 'plants');
    localStorage.setItem('daily:v1', JSON.stringify(root));
  });
  await page.reload();
  expect((await order(page))[0]).toBe('quick');
  await expect(page.locator('[data-widget="plants"]')).toHaveCount(0);
  expect(JSON.parse(await raw(page)).modules).toEqual(JSON.parse(before).modules);
});

test('dashboard theme is configured only in Daily settings and survives navigation reload and language changes', async ({ page }) => {
  await seed(page);
  const before = await raw(page);
  await expect(page.getByRole('combobox', { name: 'Dashboard theme', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Daily settings', exact: true }).click();
  const daily = page.getByRole('region', { name: 'Daily', exact: true });
  const theme = daily.getByRole('combobox', { name: 'Dashboard theme', exact: true });
  await expect(theme).toBeVisible();
  await theme.selectOption('dark');
  await expect(page.locator('.daily-shell')).not.toHaveAttribute('data-dashboard-theme', 'dark');
  await page.reload();
  await expect(theme).toHaveValue('dark');
  await showHome(page);
  await expect(page.locator('.daily-shell')).toHaveAttribute('data-dashboard-theme', 'dark');
  await expect(page.locator('.dashboard-theme-control')).toHaveCount(0);
  expect(await raw(page)).toBe(before);
});
