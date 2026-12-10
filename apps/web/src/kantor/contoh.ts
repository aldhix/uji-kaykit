// Salinan contoh JSON Kontrak API (plan F01) untuk test. Dipakai test unit dan e2e.
import { ARAH, ARAH_JALAN, type ArahAtlas, type Atlas, type GerakanAtlas, type Perabot } from '../types/sprite';

function gerakan<A extends string>(nama: string, daftarArah: readonly A[], fps: number, ulang: boolean, ukuran: number, y: number, frame = 8): GerakanAtlas<A> {
  const arah = {} as Record<A, ArahAtlas>;
  for (const a of daftarArah) arah[a] = { gambar: `${nama}_${a}.png`, frame, jangkar: { x: 0.5, y } };
  return { fps, ulang, ukuran_frame: { w: ukuran, h: ukuran }, arah };
}

const duduk = (nama: string, ulang = true, fps = 10) => gerakan(nama, ARAH, fps, ulang, 512, 0.6865);

export const ATLAS_CONTOH: Atlas = {
  px_per_petak: 128,
  gerakan: {
    jalan: gerakan('jalan', ARAH_JALAN, 10, true, 256, 0.777),
    duduk: duduk('duduk', false),
    mengetik: duduk('mengetik'),
    diam: duduk('diam', true, 2.2),
    berpikir: duduk('berpikir', true, 6),
    angkat_tangan: duduk('angkat_tangan', true, 8),
    selebrasi: duduk('selebrasi'),
  },
};

export const PERABOT_CONTOH: Perabot = {
  meja: { depan: { gambar: 'meja_depan.png', jangkar: { x: 0.5, y: 0.6865 } }, serong: { gambar: 'meja_serong.png', jangkar: { x: 0.5, y: 0.6865 } } },
  kursi: { depan: { gambar: 'kursi_depan.png', jangkar: { x: 0.5, y: 0.6865 } }, serong: { gambar: 'kursi_serong.png', jangkar: { x: 0.5, y: 0.6865 } } },
  titik_duduk: { depan: { x: 0, y: -0.503 }, serong: { x: -0.3233, y: -0.3853 } },
};
