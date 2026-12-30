import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

for (const width of [390, 1360]) {
  test('Studio at ' + width + 'px', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: 950 });
    await page.goto(pathToFileURL(resolve('index.html')).href);
    await expect(page.locator('.tile')).toHaveCount(9);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width);
    await page.click('#next');
    await expect(page.locator('h1')).toHaveText('Solar Flare');
    await page.locator('#grain').fill('55');
    await expect(page.locator('#grainValue')).toHaveText('55%');
    await page.click('#save');
    await page.reload();
    await page.click('#saved');
    await expect(page.locator('.tile')).toHaveCount(1);
    await page.click('.tile');
    await expect(page.locator('#grain')).toHaveValue('55');
    await page.click('#save');
    await expect(page.locator('.tile')).toHaveCount(0);
    await page.click('#studio');
    await page.click('#random');
    await page.click('#mix');
    await page.click('#reset');
    await page.click('#full');
    await expect(page.locator('#art')).toHaveClass('expanded');
    await page.keyboard.press('Escape');
    await expect(page.locator('#art')).not.toHaveClass('expanded');
    await page.click('#export');
    const download = page.waitForEvent('download');
    await page.click('#download');
    const png = await download;
    expect(png.suggestedFilename()).toMatch(/-1920\.png$/);
    expect(await png.failure()).toBeNull();
    expect(errors).toEqual([]);
  });
}
