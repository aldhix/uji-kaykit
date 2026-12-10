import type { Arah, Perabot, Titik } from '../types/sprite';
import type { Rute } from './alur';

/** Lantai kantor dalam petak (meja 3 × 1,5 petak muat dengan ruang jalan). */
export const LANTAI_PETAK = { w: 6, h: 4 };
/** Pusat meja di lantai (petak). Pilihan web; sprite meja/kursi/Mage duduk berjangkar di titik ini. */
export const MEJA_PETAK: Titik = { x: 3, y: 1.5 };
/** Titik awal jalan relatif terhadap meja: di kiri titik duduk, di belakang meja. */
export const AWAL_DARI_MEJA: Titik = { x: -2.4, y: -0.55 };

/** Rute Mage untuk arah tertentu: awal di kiri, kursi = meja + titik_duduk[arah] dari perabot.json. */
export function buatRute(perabot: Perabot, arah: Arah): Rute {
  const td = perabot.titik_duduk[arah];
  return {
    meja: MEJA_PETAK,
    kursi: { x: MEJA_PETAK.x + td.x, y: MEJA_PETAK.y + td.y },
    awal: { x: MEJA_PETAK.x + AWAL_DARI_MEJA.x, y: MEJA_PETAK.y + AWAL_DARI_MEJA.y },
  };
}
