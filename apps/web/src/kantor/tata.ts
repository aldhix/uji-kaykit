import type { Titik } from '../types/sprite';
import { urutanKedalaman } from './proyeksi';

/** Pusat meja di lantai (petak): titik dunia tempat meja, kursi, dan Mage berjangkar. Hanya 1 meja. */
export const MEJA_PETAK: Titik = { x: 0, y: 0 };

/** zIndex lapisan: meja < kursi < Mage (sprite Mage dan kursi = matte selisih: bagian tertutup sudah terbuang). */
export function urutanZ(): { meja: number; kursi: number; mage: number } {
  const meja = urutanKedalaman(MEJA_PETAK.x, MEJA_PETAK.y);
  return { meja, kursi: meja + 0.01, mage: meja + 0.02 };
}
