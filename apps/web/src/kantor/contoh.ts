// Salinan contoh JSON Kontrak API (plan F01) untuk test. Dipakai test unit dan e2e.
import type { Atlas, GerakanAtlas, Perabot } from '../types/sprite';

function gerakan(nama: string, fps: number, ulang: boolean, ukuran: number, y: number): GerakanAtlas {
  const arah = (a: string) => ({ gambar: `${nama}_${a}.png`, frame: 8, jangkar: { x: 0.5, y } });
  return { fps, ulang, ukuran_frame: { w: ukuran, h: ukuran }, arah: { depan: arah('depan'), serong: arah('serong') } };
}

export const ATLAS_CONTOH: Atlas = {
  px_per_petak: 128,
  gerakan: { jalan: gerakan('jalan', 10, true, 256, 0.777), duduk: gerakan('duduk', 10, false, 512, 0.6865), mengetik: gerakan('mengetik', 10, true, 512, 0.6865) },
};

export const PERABOT_CONTOH: Perabot = {
  meja: { depan: { gambar: 'meja_depan.png', jangkar: { x: 0.5, y: 0.6865 } }, serong: { gambar: 'meja_serong.png', jangkar: { x: 0.5, y: 0.6865 } } },
  kursi: { depan: { gambar: 'kursi_depan.png', jangkar: { x: 0.5, y: 0.6865 } }, serong: { gambar: 'kursi_serong.png', jangkar: { x: 0.5, y: 0.6865 } } },
  titik_duduk: { depan: { x: 0, y: -0.503 }, serong: { x: -0.3233, y: -0.3853 } },
};
