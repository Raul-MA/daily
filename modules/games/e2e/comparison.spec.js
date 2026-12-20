import { test, expect } from '@playwright/test';
import { openApp, createPlayer, createGame, testIds } from './helpers.js';

test('comparison is a separate, localized view with game and multiple player controls', async ({ page }) => {
  await openApp(page);
  await createPlayer(page, 'Ada');
  await createPlayer(page, 'Grace');
  await createPlayer(page, 'Majo');
  await createGame(page, 'Wingspan', 'wingspan_base');
  await page.getByTestId(testIds.navStats).first().click();
  await expect(page.getByTestId('wingspan-reports')).toHaveCount(0);
  await page.getByTestId('open-comparison').click();
  await page.getByTestId('comparison-game').selectOption({ label: 'Wingspan' });
  await page.getByTestId('comparison-player').nth(0).check();
  await page.getByTestId('comparison-player').nth(1).check();
  await page.getByTestId('comparison-player').nth(2).check();
  await expect(page.getByTestId('comparison-player').nth(2)).toBeFocused();
  await expect(page.getByTestId('comparison-empty')).toBeVisible();
  await page.getByRole('button', { name: 'Español', exact: true }).click();
  await expect(page.getByTestId('comparison-player').nth(2)).toBeChecked();
  await expect(page.getByTestId('comparison-view')).toContainText('Cara a cara');
  await page.getByTestId('comparison-back').click();
  await expect(page.getByTestId(testIds.statsView)).toBeVisible();
});
