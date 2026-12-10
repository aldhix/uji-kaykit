// Hitungan tampilan murni: zoom dan skala otomatis agar isi muat layar desktop.
export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 2;
export const ZOOM_LANGKAH = 0.25;

export function ubahZoom(zoom: number, arah: 1 | -1): number {
  const baru = Math.round((zoom + arah * ZOOM_LANGKAH) * 100) / 100;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, baru));
}

export function teksZoom(zoom: number): string {
  return `${zoom.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}×`;
}

export interface Kotak {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Kotak sprite di dunia: `posisi` = titik jangkar, `jangkar` = pecahan 0–1, `ukuran` = lebar/tinggi gambar (setelah skala). */
export function kotakSprite(posisi: { x: number; y: number }, ukuran: { w: number; h: number }, jangkar: { x: number; y: number }): Kotak {
  return { x: posisi.x - ukuran.w * jangkar.x, y: posisi.y - ukuran.h * jangkar.y, w: ukuran.w, h: ukuran.h };
}

export function gabung(kotak: Kotak[]): Kotak {
  const k0 = kotak[0];
  if (!k0) return { x: 0, y: 0, w: 0, h: 0 };
  let x1 = k0.x, y1 = k0.y, x2 = k0.x + k0.w, y2 = k0.y + k0.h;
  for (const k of kotak) {
    x1 = Math.min(x1, k.x);
    y1 = Math.min(y1, k.y);
    x2 = Math.max(x2, k.x + k.w);
    y2 = Math.max(y2, k.y + k.h);
  }
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/** Arah langkah zoom dari roda mouse: roda ke atas (deltaY < 0) = perbesar, ke bawah = perkecil; 0 = tidak ada. */
export function arahRoda(deltaY: number): 1 | -1 | 0 {
  return deltaY < 0 ? 1 : deltaY > 0 ? -1 : 0;
}

/** Skala otomatis (≤ 1): bingkai isi memenuhi ±`bagian` kanvas (bingkai punya tepi kosong → isi terlihat ±80%); tidak pernah membesar dari 1. */
export function skalaMuat(layar: { lebar: number; tinggi: number }, isi: Kotak, bagian = 0.92): number {
  if (isi.w <= 0 || isi.h <= 0 || layar.lebar <= 0 || layar.tinggi <= 0) return 1;
  const s = Math.min((layar.lebar * bagian) / isi.w, (layar.tinggi * bagian) / isi.h);
  return Math.min(1, Math.max(0.05, s));
}
