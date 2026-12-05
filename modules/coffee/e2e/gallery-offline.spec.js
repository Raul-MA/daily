import { test, expect } from '@playwright/test';
import { gotoApp, testIds, readCoffeeData } from './helpers.js';

test.use({ serviceWorkers: 'allow' });

test('Gallery logging history and full Daily navigation work offline without losing new records', async ({ page, context }) => {
  await gotoApp(page, undefined, 'gallery');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Log a coffee', exact: true })).toBeVisible();
  await page.locator('#beanSearch').fill('House / First Dial-In');
  await page.locator('#beanSearch').dispatchEvent('change');
  await page.locator('#doseG').fill('18');
  await page.locator('#yieldValue').fill('36');
  await page.locator('#shotTimeSeconds').fill('28');
  await page.getByTestId(testIds.saveShot).click();
  await expect(page.getByTestId(testIds.entryDetail)).toBeVisible();
  await page.getByTestId(testIds.navHistory).click();
  await page.getByLabel('Search beans or notes').fill('House');
  await expect(page.getByTestId(testIds.entryRow)).toHaveCount(1);
  expect((await readCoffeeData(page)).entries[0].brew.ratio).toBe(2);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Apps', exact: true }).click();
  await expect(page.locator('.shell-sidebar')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.reload();
  expect((await readCoffeeData(page)).entries).toHaveLength(1);
});
