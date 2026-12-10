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

// Render WebGL perangkat lunak lambat saat test paralel (muat sprite s.d. ±11 detik).
test.beforeEach(() => test.setTimeout(90_000));

test('alur utama: mulai Duduk diam → klik Mengetik tanpa error konsol', async ({ page }, info) => {
  const galat = catatGalat(page);
  await mockSprite(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Uji KayKit' })).toBeVisible();
  await expect(page.getByTestId('kantor').locator('canvas')).toBeVisible();
  const status = page.getByRole('status');
  await expect(status).toHaveText('Duduk diam', TUNGGU_MUAT);
  await expect(page.getByRole('button', { name: 'Diam' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Mengetik' }).click();
  await expect(status).toHaveText('Mengetik');
  await expect(page.getByRole('button', { name: 'Mengetik' })).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: `e2e-screenshots/kantor-${info.project.name}.png` });
  // Halaman ditinggal: animasi dan listener dilepas tanpa error.
  await page.goto('about:blank');
  await page.waitForLoadState();
  expect(galat).toEqual([]);
});

test('roda mouse: zoom naik per langkah, tanpa Depan/Serong, jangkar Mage tetap di titik meja', async ({ page }) => {
  await mockSprite(page);
  await page.goto('/');
  const kantor = page.getByTestId('kantor');
  const nilai = page.getByTestId('nilai-zoom');
  await expect(page.getByRole('status')).toHaveText('Duduk diam', TUNGGU_MUAT);
  await expect(page.getByRole('button', { name: 'Depan' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Serong' })).toHaveCount(0);
  await expect(nilai).toHaveText('1,0×');
  await expect(kantor).toHaveAttribute('data-jangkar-layar', /^-?\d+,-?\d+$/);
  const sebelum = await kantor.getAttribute('data-jangkar');
  const [lx1, ly1] = ((await kantor.getAttribute('data-jangkar-layar')) ?? '').split(',').map(Number) as [number, number];
  const kotak = await kantor.boundingBox();
  const pusatX = (kotak?.width ?? 0) / 2;
  const pusatY = (kotak?.height ?? 0) / 2;

  await page.mouse.move(pusatX, pusatY + (kotak?.y ?? 0));
  await page.mouse.wheel(0, -100);
  await expect(nilai).toHaveText('1,25×');
  await page.mouse.wheel(0, -100);
  await expect(nilai).toHaveText('1,5×');
  // Roda beruntun cepat: berhenti di batas 2×.
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -100);
  await expect(nilai).toHaveText('2,0×');
  await expect(page.getByRole('button', { name: 'Perbesar' })).toBeDisabled();
  expect(await kantor.getAttribute('data-jangkar')).toBe(sebelum);
  // Zoom 1× → 2× memperbesar jarak jangkar dari titik tengah kanvas persis 2 kali (toleransi pembulatan 2 px).
  await expect
    .poll(async () => {
      const [x2, y2] = ((await kantor.getAttribute('data-jangkar-layar')) ?? '').split(',').map(Number) as [number, number];
      return Math.max(Math.abs(x2 - (pusatX + (lx1 - pusatX) * 2)), Math.abs(y2 - (pusatY + (ly1 - pusatY) * 2)));
    })
    .toBeLessThanOrEqual(2);
  await page.mouse.wheel(0, 100);
  await expect(nilai).toHaveText('1,75×');
});

test('memuat: "Memuat sprite…" tampil, tombol gerakan nonaktif sampai gambar siap', async ({ page }) => {
  let lepas: () => void = () => undefined;
  await mockSprite(page, { tahanPng: new Promise<void>((r) => (lepas = r)) });
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Memuat sprite…');
  await expect(page.getByRole('button', { name: 'Mengetik', exact: true })).toBeDisabled();
  lepas();
  await expect(page.getByRole('status')).toHaveText('Duduk diam', TUNGGU_MUAT);
  await expect(page.getByRole('button', { name: 'Mengetik', exact: true })).toBeEnabled();
});
