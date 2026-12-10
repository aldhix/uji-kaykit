// Salinan contoh JSON kontrak data sprite (plan F03) untuk test. Dipakai test unit dan e2e.
import type { Atlas, GerakanAtlas, Perabot } from '../types/sprite';

// Angka jangkar = tiruan (nilai asli dari render).
function gerakan(nama: string, fps: number): GerakanAtlas {
  return { fps, ulang: true, ukuran_frame: { w: 1024, h: 1536 }, arah: { depan: { gambar: `${nama}_depan.png`, frame: 8, jangkar: { x: 0.5, y: 0.62 } } } };
}

export const ATLAS_CONTOH: Atlas = {
  px_per_petak: 512,
  gerakan: {
    diam: gerakan('diam', 2.2),
    mengetik: gerakan('mengetik', 10),
    berpikir: gerakan('berpikir', 6),
    angkat_tangan: gerakan('angkat_tangan', 8),
    selebrasi: gerakan('selebrasi', 10),
  },
};

export const PERABOT_CONTOH: Perabot = {
  meja: { depan: { gambar: 'meja_depan.png', jangkar: { x: 0.5, y: 0.62 } } },
  kursi: { depan: { gambar: 'kursi_depan.png', jangkar: { x: 0.5, y: 0.62 } } },
};
