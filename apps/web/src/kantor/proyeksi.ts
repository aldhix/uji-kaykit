// SATU sumber rumus proyeksi petak: kamera ortografis, rotasi X 55° (35° dari lantai), rotasi Z 45°.
// Dipakai halaman uji ini dan nanti inc-vibe. Padanan Python: apps/anim/scripts/kamera.py.
export const LEBAR_PETAK_PX = 512;

const RAD = Math.PI / 180;
const COS_Z = Math.cos(45 * RAD);
const SIN_Z = Math.sin(45 * RAD);
const SIN_LANTAI = Math.sin(35 * RAD);
const COS_LANTAI = Math.cos(35 * RAD);

/** Posisi di dunia (satuan petak): x kanan-bawah layar, y kiri-bawah layar (ke arah kamera), z naik. */
export interface TitikDunia {
  x: number;
  y: number;
  z: number;
}

export interface TitikLayar {
  x: number;
  y: number;
}

/** Petak → piksel layar; `lebar` = piksel per petak (L). */
export function keLayar({ x, y, z }: TitikDunia, lebar: number): TitikLayar {
  return {
    x: (x - y) * lebar * COS_Z,
    y: (x + y) * lebar * SIN_Z * SIN_LANTAI - z * lebar * COS_LANTAI,
  };
}

/** zIndex dari posisi lantai: x + y lebih besar = lebih dekat kamera = di depan. */
export function urutanKedalaman(x: number, y: number): number {
  return x + y;
}
