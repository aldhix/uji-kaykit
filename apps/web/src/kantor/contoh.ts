// Salinan contoh JSON kontrak data sprite (plan F03) untuk test. Dipakai test unit dan e2e.
import { ARAH, type ArahAtlas, type Atlas, type GerakanAtlas, type Perabot } from '../types/sprite';

function gerakan(nama: string, fps: number): GerakanAtlas {
  const arah = {} as Record<(typeof ARAH)[number], ArahAtlas>;
  for (const a of ARAH) arah[a] = { gambar: `${nama}_${a}.png`, frame: 8, jangkar: { x: 0.5, y: 0.6865 } };
  return { fps, ulang: true, ukuran_frame: { w: 512, h: 512 }, arah };
}

export const ATLAS_CONTOH: Atlas = {
  px_per_petak: 128,
  gerakan: {
    mengetik: gerakan('mengetik', 10),
    diam: gerakan('diam', 2.2),
    berpikir: gerakan('berpikir', 6),
    angkat_tangan: gerakan('angkat_tangan', 8),
    selebrasi: gerakan('selebrasi', 10),
  },
};

export const PERABOT_CONTOH: Perabot = {
  meja: { depan: { gambar: 'meja_depan.png', jangkar: { x: 0.5, y: 0.6865 } }, serong: { gambar: 'meja_serong.png', jangkar: { x: 0.5, y: 0.6865 } } },
  kursi: { depan: { gambar: 'kursi_depan.png', jangkar: { x: 0.5, y: 0.6865 } }, serong: { gambar: 'kursi_serong.png', jangkar: { x: 0.5, y: 0.6865 } } },
};
