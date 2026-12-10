import { test, expect, type Page } from '@playwright/test';
import { TUNGGU_MUAT, mockSprite } from './mock';

function catatGalat(page: Page): string[] {
  const galat: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') galat.push(m.text());
  });
  page.on('pageerror', (e) => galat.push(e.message));
  return galat;
}

// Render WebGL perangkat lunak di CI lambat.
test.beforeEach(() => test.setTimeout(120_000));

const DI_KURSI = [
  { tombol: 'Diam', label: 'Duduk diam' },
  { tombol: 'Mengetik', label: 'Mengetik' },
  { tombol: 'Berpikir', label: 'Berpikir' },
  { tombol: 'Angkat tangan', label: 'Angkat tangan' },
  { tombol: 'Selebrasi', label: 'Selebrasi' },
];

test('tiap tombol Di kursi: label berganti, aria-pressed pindah, tanpa error konsol', async ({ page }, info) => {
  const galat = catatGalat(page);
  await mockSprite(page);
  await page.goto('/');
  const status = page.getByRole('status');
  await expect(status).toHaveText('Duduk diam', TUNGGU_MUAT);
  const kelompok = page.getByRole('group', { name: 'Di kursi' });
  await expect(kelompok.getByRole('button')).toHaveCount(5);
  for (const { tombol, label } of DI_KURSI) {
    await kelompok.getByRole('button', { name: tombol, exact: true }).click();
    await expect(status).toHaveText(label);
    await expect(kelompok.getByRole('button', { name: tombol, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.tombol[aria-pressed="true"]')).toHaveCount(1);
  }
  await page.screenshot({ path: `e2e-screenshots/gerakan-${info.project.name}.png` });
  expect(galat).toEqual([]);
});

test('atlas gagal (404) atau tanpa selebrasi: pesan gagal, tombol gerakan nonaktif', async ({ page }) => {
  const kesalahanHalaman: string[] = [];
  page.on('pageerror', (e) => kesalahanHalaman.push(e.message));
  const gagal = 'Sprite karakter gagal dimuat. Muat ulang halaman.';
  await mockSprite(page, { atlasGagal: true });
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText(gagal);
  await page.unrouteAll();
  await mockSprite(page, { tanpaGerakan: 'selebrasi' });
  await page.reload();
  await expect(page.getByRole('alert')).toHaveText(gagal);
  await expect(page.getByRole('button', { name: 'Selebrasi' })).toBeDisabled();
  expect(kesalahanHalaman).toEqual([]);
});
