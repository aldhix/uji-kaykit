// Salinan contoh JSON Kontrak API (plan F01) untuk test. Dipakai test unit dan e2e.
import type { Atlas, GerakanAtlas, Perabot } from '../types/sprite';

function gerakan(nama: string, fps: number, ulang: boolean): GerakanAtlas {
  const arah = (a: string) => ({ gambar: `${nama}_${a}.png`, frame: 8, jangkar: { x: 0.5, y: 0.86 } });
  return { fps, ulang, arah: { depan: arah('depan'), serong: arah('serong') } };
}

export const ATLAS_CONTOH: Atlas = {
  px_per_petak: 128,
  ukuran_frame: { w: 256, h: 256 },
  gerakan: { jalan: gerakan('jalan', 10, true), duduk: gerakan('duduk', 10, false), mengetik: gerakan('mengetik', 10, true) },
};

export const PERABOT_CONTOH: Perabot = {
  meja: { depan: { gambar: 'meja_depan.png', jangkar: { x: 0.5, y: 0.65 } }, serong: { gambar: 'meja_serong.png', jangkar: { x: 0.5, y: 0.65 } } },
  kursi: { depan: { gambar: 'kursi_depan.png', jangkar: { x: 0.5, y: 0.8 } }, serong: { gambar: 'kursi_serong.png', jangkar: { x: 0.5, y: 0.8 } } },
  kursi_petak: { x: 0.5, y: 0.2 },
  awal_petak: { x: 0.05, y: 0.95 },
};
