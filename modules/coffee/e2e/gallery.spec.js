import { test, expect } from '@playwright/test';
import { gotoApp, bean, entry, emptyData, readCoffeeData, fillShotForm, testIds } from './helpers.js';

async function gallery(page, data) {
  await gotoApp(page, data, 'gallery');
}

test('gallery is the default and Classic remains selectable without changing coffee data', async ({ page }) => {
  await page.goto('/daily/#/coffee');
  await expect(page.locator('[data-module=coffee]')).toHaveAttribute('data-design', 'gallery');
  await gallery(page);
  const before = await readCoffeeData(page);
  await page.getByTestId(testIds.navSettings).click();
  await page.getByLabel('Coffee appearance').selectOption('classic');
  await expect(page.locator('[data-module=coffee]')).toHaveAttribute('data-design', 'classic');
  await page.getByLabel('Coffee appearance').selectOption('gallery');
  expect(await readCoffeeData(page)).toEqual(before);
});

test('gallery reuses complete drink saves edits calculations and optional details', async ({ page }) => {
  await gallery(page);
  await expect(page.getByRole('heading', { name: 'Log a coffee', exact: true })).toBeVisible();
  await expect(page.locator('#doseG')).toBeVisible();
  await expect(page.locator('#colorDescription')).not.toBeVisible();
  for (const detail of await page.locator('.gallery-details').all()) await detail.locator('summary').click();
  await fillShotForm(page, { drinkType: 'cappuccino', milkMl: '130', milkBrand: 'Local', milkType: 'whole' });
  await expect(page.getByTestId(testIds.ratioPreview)).toHaveText('1:2.33');
  await page.getByTestId(testIds.saveShot).click();
  await expect(page.getByTestId(testIds.entryDetail)).toBeVisible();
  let data = await readCoffeeData(page);
  expect(data.entries[0].taste.overallScore).toBe(8);
  expect(data.entries[0].brew.milkBrand).toBe('Local');
  await page.getByTestId(testIds.editEntry).click();
  await page.locator('#doseG').fill('20');
  await page.getByTestId(testIds.saveShot).click();
  await expect(page.getByTestId(testIds.entryDetail)).toBeVisible();
  data = await readCoffeeData(page);
  expect(data.entries).toHaveLength(1);
  expect(data.entries[0].grind.doseG).toBe(20);
});

test('gallery adds beans inline preserving the coffee draft and selects the saved bean', async ({ page }) => {
  await gallery(page);
  await page.locator('#doseG').fill('19');
  await page.getByRole('button', { name: 'Add beans', exact: true }).click();
  await page.getByLabel('Brand', { exact: true }).fill('New roaster');
  await page.getByLabel('Blend', { exact: true }).fill('Morning');
  await page.getByRole('button', { name: 'Save beans', exact: true }).click();
  await expect(page.locator('#beanSearch')).toHaveValue('New roaster / Morning');
  await expect(page.locator('#doseG')).toHaveValue('19');
  expect((await readCoffeeData(page)).beanPresets).toHaveLength(2);
  expect((await readCoffeeData(page)).entries).toHaveLength(0);
});

test('gallery bean quota failures preserve the inline draft and do not create a bean', async ({ page }) => {
  await gallery(page);
  await page.getByRole('button', { name: 'Add beans', exact: true }).click();
  await page.getByLabel('Brand', { exact: true }).fill('Unsaved');
  await page.getByLabel('Blend', { exact: true }).fill('Draft');
  const before = await readCoffeeData(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'daily:v1') throw new Error('QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.getByRole('button', { name: 'Save beans', exact: true }).click();
  await expect(page.getByTestId(testIds.toast)).toContainText('QuotaExceededError');
  await expect(page.getByLabel('Brand', { exact: true })).toHaveValue('Unsaved');
  expect(await readCoffeeData(page)).toEqual(before);
});

test('gallery search combines filters and survives detail navigation and language remounts', async ({ page }) => {
  const entries = [entry({ taste: { tastingNotes: 'Brown sugar' } }), entry({ id: 'second', taste: { overallScore: 5, tastingNotes: 'Citrus' } })];
  await gallery(page, emptyData({ beanPresets: [bean()], entries }));
  await page.getByTestId(testIds.navHistory).click();
  await page.getByLabel('Search beans or notes').fill('brown');
  await expect(page.getByTestId(testIds.entryRow)).toHaveCount(1);
  await page.getByTestId(testIds.toggleFilters).click();
  await page.locator('#scoreMin').fill('7');
  await page.getByTestId(testIds.entryRow).click();
  await page.goBack();
  await expect(page.getByLabel('Search beans or notes')).toHaveValue('brown');
  await expect(page.locator('#scoreMin')).toHaveValue('7');
  await expect(page.getByTestId(testIds.entryRow)).toHaveCount(1);
  await page.getByRole('button', { name: 'Español', exact: true }).click();
  await expect(page.getByLabel('Buscar granos o notas')).toHaveValue('brown');
  await page.getByLabel('Buscar granos o notas').fill('no match');
  await expect(page.getByTestId(testIds.entryRow)).toHaveCount(0);
  await page.getByRole('button', { name: 'Limpiar búsqueda y filtros' }).click();
  await expect(page.getByTestId(testIds.entryRow)).toHaveCount(2);
});

test('gallery language changes preserve disclosure state score and unsaved coffee values', async ({ page }) => {
  await gallery(page);
  await page.locator('#doseG').fill('18');
  await page.locator('#yieldValue').fill('36');
  await page.locator('.gallery-details').first().locator('summary').click();
  await page.locator('#roastDate').fill('2026-12-01');
  await page.getByRole('button', { name: 'Español', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Registrar un café', exact: true })).toBeVisible();
  await expect(page.locator('#roastDate')).toBeVisible();
  await expect(page.locator('#roastDate')).toHaveValue('2026-12-01');
  await expect(page.getByTestId(testIds.ratioPreview)).toHaveText('1:2');
});

test('gallery works with Daily menus at phone and desktop widths and follows dark mode', async ({ page }) => {
  await gallery(page);
  const before = await readCoffeeData(page);
  for (const width of [320, 390, 900, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    if (!(await page.locator('.shell-sidebar').isVisible())) await page.getByRole('button', { name: 'Apps', exact: true }).click();
    await expect(page.locator('.shell-sidebar')).toBeVisible();
    const moduleColor = await page.locator('[data-module=coffee]').evaluate(node => getComputedStyle(node).backgroundColor);
    await expect(page.locator('.shell-sidebar')).toHaveCSS('background-color', moduleColor);
    if (width < 900) await page.keyboard.press('Escape');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('[data-module=coffee]')).toHaveCSS('background-color', 'rgb(23, 23, 25)');
  expect(await readCoffeeData(page)).toEqual(before);
});
