import { test, expect, type Page } from '@playwright/test';

function catatGalat(page: Page): string[] {
  const galat: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') galat.push(m.text());
  });
  page.on('pageerror', (e) => galat.push(e.message));
  return galat;
}

// Render WebGL perangkat lunak lambat saat test paralel.
test.beforeEach(() => test.setTimeout(90_000));
const TUNGGU = { timeout: 30_000 };

test('alur utama: Duduk diam + kanvas → klik Mengetik → tinggalkan halaman tanpa error konsol', async ({ page }, info) => {
  const galat = catatGalat(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Uji KayKit' })).toBeVisible();
  await expect(page.getByTestId('kantor').locator('canvas')).toBeVisible(TUNGGU);
  const status = page.getByRole('status');
  await expect(status).toHaveText('Duduk diam', TUNGGU);
  await page.getByRole('button', { name: 'Mengetik' }).click();
  await expect(status).toHaveText('Mengetik');
  await expect(page.getByRole('button', { name: 'Mengetik' })).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: `e2e-screenshots/kantor-${info.project.name}.png` });
  await page.goto('about:blank');
  await page.waitForLoadState();
  expect(galat).toEqual([]);
});

test('hanya 3 tombol gerakan; roda mouse ke atas 2× → zoom naik 0,5', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Duduk diam', TUNGGU);
  const gerakan = page.getByRole('group', { name: 'Di kursi' }).getByRole('button');
  await expect(gerakan).toHaveText(['Diam', 'Mengetik', 'Berpikir']);
  for (const n of ['Angkat tangan', 'Selebrasi', 'Bayangan lembut']) await expect(page.getByRole('button', { name: n })).toHaveCount(0);

  const nilai = page.getByTestId('nilai-zoom');
  await expect(nilai).toHaveText('1,0×');
  const kotak = await page.getByTestId('kantor').boundingBox();
  await page.mouse.move((kotak?.x ?? 0) + (kotak?.width ?? 0) / 2, (kotak?.y ?? 0) + (kotak?.height ?? 0) / 2);
  await page.mouse.wheel(0, -100);
  await expect(nilai).toHaveText('1,25×');
  await page.mouse.wheel(0, -100);
  await expect(nilai).toHaveText('1,5×');
});

test('glb 404 → pesan gagal tampil, tombol gerakan nonaktif', async ({ page }) => {
  await page.route('**/model/kantor.glb', (r) => r.fulfill({ status: 404, body: 'tidak ada' }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('Model kantor gagal dimuat. Muat ulang halaman.');
  for (const n of ['Diam', 'Mengetik', 'Berpikir']) await expect(page.getByRole('button', { name: n, exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: /^Kamera:/ })).toBeDisabled();
});

test('kamera: buka dari belakang → Mengetik + zoom → ganti ke depan (status dan zoom tetap) → klik cepat 3× berakhir Belakang', async ({ page }) => {
  const galat = catatGalat(page);
  await page.goto('/');
  const kamera = page.getByRole('button', { name: /^Kamera:/ });
  await expect(page.getByRole('status')).toHaveText('Duduk diam', TUNGGU);
  await expect(kamera).toHaveText('Kamera: Belakang');
  await page.getByRole('button', { name: 'Mengetik' }).click();
  await expect(page.getByRole('status')).toHaveText('Mengetik');
  await page.screenshot({ path: 'e2e-screenshots/kamera-belakang.png' });
  await page.getByRole('button', { name: 'Perbesar' }).click();
  await expect(page.getByTestId('nilai-zoom')).toHaveText('1,25×');

  await kamera.click();
  await expect(kamera).toHaveText('Kamera: Depan');
  await expect(page.getByRole('status')).toHaveText('Mengetik');
  await expect(page.getByTestId('nilai-zoom')).toHaveText('1,25×');
  await page.getByRole('button', { name: 'Perkecil' }).click();
  await page.screenshot({ path: 'e2e-screenshots/kamera-depan.png' });

  await kamera.click();
  await expect(kamera).toHaveText('Kamera: Belakang');
  await kamera.click({ clickCount: 3, delay: 0 });
  await expect(kamera).toHaveText('Kamera: Depan');
  expect(galat).toEqual([]);
});

test('meja lengkap + karakter Knight: screenshot bawaan (belakang) dan setelah klik kamera (depan), sedang Mengetik', async ({ page }) => {
  await page.goto('/');
  const kamera = page.getByRole('button', { name: /^Kamera:/ });
  await expect(page.getByRole('status')).toHaveText('Duduk diam', TUNGGU);
  await page.getByRole('button', { name: 'Mengetik' }).click();
  await expect(page.getByRole('status')).toHaveText('Mengetik');
  await expect(kamera).toHaveText('Kamera: Belakang');
  await page.screenshot({ path: 'e2e-screenshots/knight-belakang.png' });
  await kamera.click();
  await expect(kamera).toHaveText('Kamera: Depan');
  await page.screenshot({ path: 'e2e-screenshots/knight-depan.png' });
});
