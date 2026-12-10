import { test, expect } from '@playwright/test';

test('buka / : kanvas PixiJS tampil tanpa error konsol', async ({ page }, info) => {
  const galat: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') galat.push(m.text());
  });
  page.on('pageerror', (e) => galat.push(e.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Uji KayKit' })).toBeVisible();
  const kanvas = page.getByTestId('kantor').locator('canvas');
  await expect(kanvas).toBeVisible();
  const kotak = await kanvas.boundingBox();
  expect(kotak?.width).toBeGreaterThan(100);
  await page.screenshot({ path: `e2e-screenshots/kantor-${info.project.name}.png` });
  expect(galat).toEqual([]);
});
