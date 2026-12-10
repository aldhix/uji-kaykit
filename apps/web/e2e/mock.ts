import { deflateSync } from 'node:zlib';
import type { Page } from '@playwright/test';
import { ATLAS_CONTOH, PERABOT_CONTOH } from '../src/kantor/contoh';
import type { Atlas } from '../src/types/sprite';

/** Batas tunggu sprite selesai dimuat: 12 sheet + WebGL perangkat lunak, terukur 5–11 detik saat 4 test paralel. */
export const TUNGGU_MUAT = { timeout: 30_000 };

// Peta CRC32 untuk penulis PNG kecil (tanpa dependensi).
const TABEL = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc(b: Buffer): number {
  let c = 0xffffffff;
  for (const x of b) c = (TABEL[(c ^ x) & 0xff] as number) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function potong(tipe: string, isi: Buffer): Buffer {
  const t = Buffer.from(tipe, 'ascii');
  const panjang = Buffer.alloc(4);
  panjang.writeUInt32BE(isi.length);
  const cek = Buffer.alloc(4);
  cek.writeUInt32BE(crc(Buffer.concat([t, isi])));
  return Buffer.concat([panjang, t, isi, cek]);
}

/** PNG RGBA: `jumlah` frame berjajar (lebar × tinggi per frame), persegi berwarna di tengah tiap frame. */
export function buatPng(jumlah: number, lebar: number, tinggi: number, warna: [number, number, number]): Buffer {
  const W = jumlah * lebar;
  const baris = Buffer.alloc(1 + W * 4);
  for (let x = 0; x < W; x++) {
    const fx = (x % lebar) / lebar;
    if (fx > 0.3 && fx < 0.7) baris.set([...warna, 255], 1 + x * 4);
  }
  const kosong = Buffer.alloc(1 + W * 4);
  const mentah = Buffer.concat(Array.from({ length: tinggi }, (_, y) => (y / tinggi > 0.2 && y / tinggi < 0.95 ? baris : kosong)));
  const kepala = Buffer.alloc(13);
  kepala.writeUInt32BE(W, 0);
  kepala.writeUInt32BE(tinggi, 4);
  kepala.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    potong('IHDR', kepala),
    potong('IDAT', deflateSync(mentah)),
    potong('IEND', Buffer.alloc(0)),
  ]);
}

/** Salinan atlas contoh kontrak; `tanpa` = nama gerakan yang dihapus (menguji atlas tidak lengkap). */
function atlasMock(tanpa?: string): unknown {
  const salin = JSON.parse(JSON.stringify(ATLAS_CONTOH)) as { gerakan: Record<string, unknown> };
  if (tanpa) delete salin.gerakan[tanpa];
  return salin;
}

/** Mock data sprite: JSON sesuai Kontrak data di plan + PNG buatan sendiri. `atlasGagal` → atlas.json 404. */
export async function mockSprite(page: Page, opsi: { atlasGagal?: boolean; tahanPng?: Promise<void>; tanpaGerakan?: string } = {}): Promise<void> {
  const cache = new Map<string, Buffer>();
  await page.route('**/sprites/mage/atlas.json', (r) =>
    opsi.atlasGagal ? r.fulfill({ status: 404, body: 'tidak ada' }) : r.fulfill({ json: atlasMock(opsi.tanpaGerakan) }),
  );
  await page.route('**/sprites/perabot.json', (r) => r.fulfill({ json: PERABOT_CONTOH }));
  await page.route(/\/sprites\/.*\.png$/, async (r) => {
    await opsi.tahanPng;
    const nama = new URL(r.request().url()).pathname.split('/').pop() ?? '';
    // Nama berkas: <gerakan>_<arah>.png (gerakan bisa memuat garis bawah, mis. angkat_tangan); perabot: meja_*/kursi_*.
    const gerakan = nama.replace(/_depan\.png$/, '').replace(/\.png$/, '');
    const g = gerakan in ATLAS_CONTOH.gerakan ? ATLAS_CONTOH.gerakan[gerakan as keyof Atlas['gerakan']] : undefined;
    const mage = g !== undefined && !nama.startsWith('meja') && !nama.startsWith('kursi');
    const kunci = mage ? nama : gerakan.split('_')[0] ?? gerakan;
    let png = cache.get(kunci);
    if (!png) {
      if (mage) {
        png = buatPng(g.arah.depan.frame, g.ukuran_frame.w, g.ukuran_frame.h, [29, 78, 216]);
      } else {
        // Ukuran seperti sprite asli (bingkai meja 2048×1792, kursi = bingkai Mage) agar tata letak e2e mewakili.
        png = gerakan === 'meja' ? buatPng(1, 2048, 1792, [146, 105, 60]) : buatPng(1, 1024, 1536, [120, 120, 130]);
      }
      cache.set(kunci, png);
    }
    return r.fulfill({ contentType: 'image/png', body: png });
  });
}
