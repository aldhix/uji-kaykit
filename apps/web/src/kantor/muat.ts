import { Assets, Rectangle, Texture } from 'pixi.js';
import { useEffect, useState } from 'react';
import { ARAH, GERAKAN, type Arah, type Atlas, type Gerakan, type Perabot } from '../types/sprite';
import { bacaAtlas, bacaPerabot } from './atlas';

const DASAR = '/sprites/';
const DASAR_MAGE = `${DASAR}mage/`;

/** Semua tekstur siap pakai: frame Mage per gerakan × arah, serta meja dan kursi per arah. */
export interface SpriteSiap {
  atlas: Atlas;
  perabot: Perabot;
  frame: Record<Gerakan, Record<Arah, Texture[]>>;
  meja: Record<Arah, Texture>;
  kursi: Record<Arah, Texture>;
}

export type StatusMuat = { tahap: 'memuat' } | { tahap: 'gagal' } | { tahap: 'siap'; sprite: SpriteSiap };

async function ambilJson(url: string): Promise<unknown> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return (await r.json()) as unknown;
}

function potongSheet(sheet: Texture, jumlah: number, w: number, h: number): Texture[] {
  if (sheet.width < jumlah * w || sheet.height < h) throw new Error('ukuran sheet tidak cocok dengan atlas');
  return Array.from({ length: jumlah }, (_, i) => new Texture({ source: sheet.source, frame: new Rectangle(i * w, 0, w, h) }));
}

export async function muatSprite(): Promise<SpriteSiap> {
  const atlas = bacaAtlas(await ambilJson(`${DASAR_MAGE}atlas.json`));
  const perabot = bacaPerabot(await ambilJson(`${DASAR}perabot.json`));
  if (!atlas || !perabot) throw new Error('atlas/perabot tidak valid');

  const frame = {} as SpriteSiap['frame'];
  const tugas: Promise<void>[] = [];
  for (const g of GERAKAN) {
    frame[g] = {} as Record<Arah, Texture[]>;
    for (const a of ARAH) {
      const { w, h } = atlas.gerakan[g].ukuran_frame;
      const info = atlas.gerakan[g].arah[a];
      tugas.push(Assets.load<Texture>(DASAR_MAGE + info.gambar).then((t) => void (frame[g][a] = potongSheet(t, info.frame, w, h))));
    }
  }
  const meja = {} as Record<Arah, Texture>;
  const kursi = {} as Record<Arah, Texture>;
  for (const a of ARAH) {
    tugas.push(Assets.load<Texture>(DASAR + perabot.meja[a].gambar).then((t) => void (meja[a] = t)));
    tugas.push(Assets.load<Texture>(DASAR + perabot.kursi[a].gambar).then((t) => void (kursi[a] = t)));
  }
  await Promise.all(tugas);
  return { atlas, perabot, frame, meja, kursi };
}

/** Memuat atlas + perabot + gambar sekali. Gagal apa pun → tahap 'gagal' (tanpa menebak nilai). */
export function useSprite(): StatusMuat {
  const [status, setStatus] = useState<StatusMuat>({ tahap: 'memuat' });
  useEffect(() => {
    let batal = false;
    muatSprite().then(
      (sprite) => !batal && setStatus({ tahap: 'siap', sprite }),
      () => !batal && setStatus({ tahap: 'gagal' }),
    );
    return () => {
      batal = true;
    };
  }, []);
  return status;
}
