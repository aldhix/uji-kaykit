import { test, expect, type Page } from '@playwright/test';
import { mockSprite } from './mock';

function catatGalat(page: Page): string[] {
  const galat: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') galat.push(m.text());
  });
  page.on('pageerror', (e) => galat.push(e.message));
  return galat;
}

test('alur utama: Berjalan → Duduk → Mengetik tanpa error konsol', async ({ page }, info) => {
  const galat = catatGalat(page);
  await mockSprite(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Uji KayKit' })).toBeVisible();
  await expect(page.getByTestId('kantor').locator('canvas')).toBeVisible();
  const status = page.getByRole('status');
  await expect(status).toHaveText('Berjalan ke meja');
  await expect(page.getByRole('button', { name: 'Jalan' })).toHaveAttribute('aria-pressed', 'true');
  await expect(status).toHaveText('Duduk', { timeout: 10_000 });
  await expect(status).toHaveText('Mengetik', { timeout: 10_000 });
  await expect(page.getByRole('button', { name: 'Mengetik' })).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: `e2e-screenshots/kantor-${info.project.name}.png` });
  expect(galat).toEqual([]);
});

test('Serong + Zoom 2×: label dan arah berubah, jangkar tidak bergeser', async ({ page }) => {
  await mockSprite(page);
  await page.goto('/');
  const kantor = page.getByTestId('kantor');
  await page.getByRole('button', { name: 'Mengetik' }).click();
  await expect(page.getByRole('status')).toHaveText('Mengetik');
  await expect(kantor).toHaveAttribute('data-jangkar', /^-?\d+,-?\d+$/);
  const sebelum = await kantor.getAttribute('data-jangkar');

  await page.getByRole('button', { name: 'Serong' }).click();
  await expect(page.getByRole('button', { name: 'Serong' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Depan' })).toHaveAttribute('aria-pressed', 'false');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Perbesar' }).click();
  await expect(page.getByTestId('nilai-zoom')).toHaveText('2,0×');
  await expect(page.getByRole('button', { name: 'Perbesar' })).toBeDisabled();
  await expect(page.getByRole('status')).toHaveText('Mengetik');
  expect(await kantor.getAttribute('data-jangkar')).toBe(sebelum);
});

test('atlas 404: pesan gagal tampil', async ({ page }) => {
  const kesalahanHalaman: string[] = [];
  page.on('pageerror', (e) => kesalahanHalaman.push(e.message));
  await mockSprite(page, { atlasGagal: true });
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('Sprite karakter gagal dimuat. Muat ulang halaman.');
  expect(kesalahanHalaman).toEqual([]);
});
