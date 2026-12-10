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

// Render WebGL perangkat lunak di CI lambat; rute keliling ≈ 19 detik waktu animasi.
test.beforeEach(() => test.setTimeout(120_000));

const DI_KURSI = [
  { tombol: 'Duduk', label: 'Duduk' },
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
  await expect(status).toHaveText('Berjalan ke meja', TUNGGU_MUAT);
  const kelompok = page.getByRole('group', { name: 'Di kursi' });
  for (const { tombol, label } of DI_KURSI) {
    await kelompok.getByRole('button', { name: tombol, exact: true }).click();
    await expect(status).toHaveText(label);
    await expect(kelompok.getByRole('button', { name: tombol, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.tombol[aria-pressed="true"]').filter({ hasNotText: /Depan|Serong/ })).toHaveCount(1);
  }
  await expect(page.getByRole('button', { name: 'Jalan ke meja' })).toHaveAttribute('aria-pressed', 'false');
  await page.screenshot({ path: `e2e-screenshots/gerakan-${info.project.name}.png` });
  expect(galat).toEqual([]);
});

test('tombol HP: tinggi ≥ 44 px dan tidak keluar layar', async ({ page }) => {
  await mockSprite(page);
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Berjalan ke meja', TUNGGU_MUAT);
  const lebarLayar = page.viewportSize()?.width ?? 0;
  const tombol = page.getByRole('region', { name: 'Kontrol Mage' }).getByRole('button');
  for (const t of await tombol.all()) {
    const kotak = await t.boundingBox();
    expect(kotak?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect((kotak?.x ?? 0) + (kotak?.width ?? 0)).toBeLessThanOrEqual(lebarLayar);
  }
});

test('Jalan keliling: label, Serong nonaktif, lalu kembali Duduk → Mengetik', async ({ page }) => {
  const galat = catatGalat(page);
  await mockSprite(page);
  await page.goto('/');
  const status = page.getByRole('status');
  await page.getByRole('button', { name: 'Serong' }).click();
  await expect(page.getByRole('button', { name: 'Serong' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Jalan keliling' }).click();
  await expect(status).toHaveText('Jalan keliling');
  await expect(page.getByRole('button', { name: 'Jalan keliling' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Serong' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Depan' })).toHaveAttribute('aria-pressed', 'true');
  // Rute 15 petak ÷ 0,8 petak/detik ≈ 19 detik.
  await expect(status).toHaveText('Duduk', { timeout: 90_000 });
  await expect(page.getByRole('button', { name: 'Serong' })).toBeEnabled();
  // Setelah keliling, tampilan kembali ke pilihan sebelumnya (Serong).
  await expect(page.getByRole('button', { name: 'Serong' })).toHaveAttribute('aria-pressed', 'true');
  await expect(status).toHaveText('Mengetik', { timeout: 10_000 });
  expect(galat).toEqual([]);
});

test('klik Di kursi saat keliling: langsung di kursi (klik terakhir menang)', async ({ page }) => {
  await mockSprite(page);
  await page.goto('/');
  const status = page.getByRole('status');
  await page.getByRole('button', { name: 'Serong' }).click();
  await page.getByRole('button', { name: 'Jalan keliling' }).click();
  await expect(status).toHaveText('Jalan keliling');
  await expect(page.getByRole('button', { name: 'Depan' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Selebrasi' }).click();
  await expect(status).toHaveText('Selebrasi');
  await expect(page.getByRole('button', { name: 'Serong' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Serong' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Jalan keliling' })).toHaveAttribute('aria-pressed', 'false');
});

test('atlas tanpa selebrasi: pesan gagal, tombol gerakan nonaktif', async ({ page }) => {
  await mockSprite(page, { tanpaGerakan: 'selebrasi' });
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('Sprite karakter gagal dimuat. Muat ulang halaman.');
  await expect(page.getByRole('button', { name: 'Selebrasi' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Jalan keliling' })).toBeDisabled();
});
