import type { Titik } from '../types/sprite';
import { urutanKedalaman } from './proyeksi';

/** Lantai kantor dalam petak. */
export const LANTAI_PETAK = { w: 6, h: 4 };
/** Pusat meja di lantai (petak). Pilihan web; sprite meja/kursi/Mage berjangkar di titik ini. */
export const MEJA_PETAK: Titik = { x: 3, y: 1.5 };

/** zIndex lapisan: kursi < meja < Mage (Mage duduk di kursi, di depan meja). */
export function urutanZ(): { kursi: number; meja: number; mage: number } {
  const meja = urutanKedalaman(MEJA_PETAK.y);
  return { kursi: meja - 0.01, meja, mage: meja + 0.01 };
}
