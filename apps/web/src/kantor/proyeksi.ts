// SATU sumber rumus proyeksi petak (kamera ortografis dari depan, azimuth 0°, menunduk 52°).
// Dipakai halaman uji ini dan nanti inc-vibe. Padanan Python: apps/anim/scripts/kamera.py.
export const SUDUT_KAMERA_DERAJAT = 52;
export const LEBAR_PETAK_PX = 128;

const RAD = (SUDUT_KAMERA_DERAJAT * Math.PI) / 180;
const SIN = Math.sin(RAD);
const COS = Math.cos(RAD);

/** Posisi di dunia: x = kolom (kanan +), y = baris (makin besar makin dekat kamera), z = tinggi (satuan petak). */
export interface TitikDunia {
  x: number;
  y: number;
  z: number;
}

export interface TitikLayar {
  x: number;
  y: number;
}

export function tinggiPetak(lebar: number): number {
  return lebar * SIN;
}

export function keLayar({ x, y, z }: TitikDunia, lebar: number): TitikLayar {
  return { x: x * lebar, y: y * lebar * SIN - z * lebar * COS };
}

/** zIndex: y lebih besar = di depan. */
export function urutanKedalaman(y: number): number {
  return y;
}
