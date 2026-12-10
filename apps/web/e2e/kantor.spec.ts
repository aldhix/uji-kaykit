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
  await page.waitForTimeout(1000); // beri waktu baur 0,3 detik selesai sebelum difoto (bukan penentu lulus)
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
});
