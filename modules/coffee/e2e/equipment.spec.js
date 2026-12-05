import { test, expect } from '@playwright/test';
import { gotoApp, emptyData, bean, entry, testIds, readCoffeeData } from './helpers.js';

async function settings(page) { await page.getByTestId(testIds.navSettings).click(); }
async function addItem(page, category, name) {
  await page.locator('#equipment-item-category').selectOption(category);
  await page.getByLabel('Equipment name', { exact: true }).fill(name);
  await page.getByRole('button', { name: 'Add equipment', exact: true }).click();
}

test('editable categories and equipment defaults feed the individual coffee selectors', async ({ page }) => {
  await gotoApp(page, undefined, 'gallery');
  await settings(page);
  await page.getByLabel('New category', { exact: true }).fill('Scale / Báscula');
  await page.getByRole('button', { name: 'Add category', exact: true }).click();
  const data = await readCoffeeData(page);
  const category = data.equipmentCatalog.categories.find(value => value.name === 'Scale / Báscula');
  await addItem(page, category.id, 'My scale');
  const item = (await readCoffeeData(page)).equipmentCatalog.items.find(value => value.name === 'My scale');
  await page.locator(`[data-equipment-default="${category.id}"]`).selectOption(item.id);
  await page.getByRole('button', { name: 'Save equipment defaults', exact: true }).click();
  await page.getByTestId(testIds.navNew).click();
  await page.locator('.equipment-log > summary').click();
  await expect(page.getByLabel('Scale / Báscula', { exact: true })).toHaveValue(item.id);
  await page.getByRole('button', { name: 'Español', exact: true }).click();
  await expect(page.getByLabel('Scale / Báscula', { exact: true })).toHaveValue(item.id);
});

test('a portafilter override saves on its coffee while the next coffee keeps the setting default', async ({ page }) => {
  await gotoApp(page, undefined, 'gallery');
  await settings(page);
  await addItem(page, 'portafilter', 'Bottomless');
  await addItem(page, 'grinder', 'New grinder');
  const item = (await readCoffeeData(page)).equipmentCatalog.items.find(value => value.name === 'Bottomless');
  const grinder = (await readCoffeeData(page)).equipmentCatalog.items.find(value => value.name === 'New grinder');
  await page.getByTestId(testIds.navNew).click();
  await page.locator('.equipment-log > summary').click();
  await page.getByLabel('Portafilter', { exact: true }).selectOption(item.id);
  await expect(page.locator('.equipment-log > summary')).toContainText('Bottomless');
  await page.getByLabel('Grinder', { exact: true }).selectOption(grinder.id);
  await expect(page.locator('#grindSetting-label')).toContainText('New grinder');
  await page.locator('#beanSearch').fill('House / First Dial-In');
  await page.locator('#beanSearch').dispatchEvent('change');
  await page.locator('#doseG').fill('18');
  await page.locator('#yieldValue').fill('36');
  await page.getByTestId(testIds.saveShot).click();
  await expect(page.getByTestId(testIds.entryDetail)).toContainText('Bottomless');
  await expect(page.getByTestId(testIds.entryDetail)).toContainText('New grinder');
  await page.getByTestId(testIds.navHistory).click();
  await page.getByTestId(testIds.historyViewDetailed).click();
  await expect(page.getByTestId(testIds.entryRow)).toContainText('New grinder');
  await page.getByTestId(testIds.navNew).click();
  await page.locator('.equipment-log > summary').click();
  const catalog = (await readCoffeeData(page)).equipmentCatalog;
  const regular = catalog.items.find(value => value.name === 'Regular Gaggia');
  await expect(page.getByLabel('Portafilter', { exact: true })).toHaveValue(regular.id);
});

test('old entries show frozen default equipment without navigation writes and persist it with an explicit save', async ({ page }) => {
  await gotoApp(page, emptyData({ beanPresets: [bean()], entries: [entry()] }), 'gallery');
  await page.evaluate(() => {
    const root = JSON.parse(localStorage.getItem('daily:v1'));
    delete root.modules.coffee.data.equipmentCatalog;
    delete root.modules.coffee.data.entries[0].equipment;
    localStorage.setItem('daily:v1', JSON.stringify(root));
  });
  await page.reload();
  const before = await readCoffeeData(page);
  await page.getByTestId(testIds.navHistory).click();
  await page.getByTestId(testIds.entryRow).click();
  await expect(page.getByTestId(testIds.entryDetail)).toContainText('Gaggia Classic basket');
  expect(await readCoffeeData(page)).toEqual(before);
  await settings(page);
  await addItem(page, 'tamper', 'New tamper');
  const saved = await readCoffeeData(page);
  expect(saved.entries[0].equipment.tamper.itemName).toBe('Gaggia tamper');
  expect(saved.entries[0].updatedAt).toBe(before.entries[0].updatedAt);
  expect(saved.entries[0].prep).toEqual(before.entries[0].prep);
});

test('equipment quota errors preserve the catalog draft and existing records', async ({ page }) => {
  await gotoApp(page, undefined, 'gallery');
  await settings(page);
  const before = await readCoffeeData(page);
  await page.getByLabel('New category', { exact: true }).fill('Unsaved scale');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'daily:v1') throw new Error('QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.getByRole('button', { name: 'Add category', exact: true }).click();
  await expect(page.getByTestId(testIds.toast)).toContainText('QuotaExceededError');
  await expect(page.getByLabel('New category', { exact: true })).toHaveValue('Unsaved scale');
  expect(await readCoffeeData(page)).toEqual(before);
});

test('archiving gear removes it from new selections while saved coffee details retain its name', async ({ page }) => {
  await gotoApp(page, emptyData({ beanPresets: [bean()], entries: [entry()] }), 'gallery');
  await settings(page);
  const item = (await readCoffeeData(page)).equipmentCatalog.items.find(value => value.name === 'Gaggia tamper');
  await page.locator('.equipment-inventory > summary').click();
  await page.locator(`[data-equipment-archive="${item.id}"]`).click();
  await page.getByTestId(testIds.navHistory).click();
  await page.getByTestId(testIds.entryRow).click();
  await expect(page.getByTestId(testIds.entryDetail)).toContainText('Gaggia tamper');
  await page.getByTestId(testIds.navNew).click();
  await page.locator('.equipment-log > summary').click();
  await expect(page.getByLabel('Tamper', { exact: true })).toHaveValue('');
  await page.setViewportSize({ width: 320, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
