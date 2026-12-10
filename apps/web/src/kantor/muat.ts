import { Assets, Rectangle, Texture } from 'pixi.js';
import { useEffect, useState } from 'react';
import { GERAKAN, type Atlas, type Gerakan, type Perabot } from '../types/sprite';
import { bacaAtlas, bacaPerabot } from './atlas';

const DASAR = '/sprites/';
const DASAR_MAGE = `${DASAR}mage/`;

/** Semua tekstur siap pakai: frame Mage per gerakan, serta meja dan kursi. */
export interface SpriteSiap {
  atlas: Atlas;
  perabot: Perabot;
  frame: Record<Gerakan, Texture[]>;
  meja: Texture;
  kursi: Texture;
}

export type StatusMuat = { tahap: 'memuat' } | { tahap: 'gagal' } | { tahap: 'siap'; sprite: SpriteSiap };

async function ambilJson(url: string): Promise<unknown> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return (await r.json()) as unknown;
}

/** Linear + mipmap: tidak bergerigi saat diperkecil (bukan pixel art). */
async function muatTekstur(url: string): Promise<Texture> {
  const t = await Assets.load<Texture>(url);
  t.source.scaleMode = 'linear';
  t.source.autoGenerateMipmaps = true;
  return t;
}

function potongSheet(sheet: Texture, jumlah: number, w: number, h: number): Texture[] {
  if (sheet.width < jumlah * w || sheet.height < h) throw new Error('ukuran sheet tidak cocok dengan atlas');
  return Array.from({ length: jumlah }, (_, i) => new Texture({ source: sheet.source, frame: new Rectangle(i * w, 0, w, h) }));
}

export async function muatSprite(): Promise<SpriteSiap> {
  const atlas = bacaAtlas(await ambilJson(`${DASAR_MAGE}atlas.json`));
  const perabot = bacaPerabot(await ambilJson(`${DASAR}perabot.json`));
  if (!atlas || !perabot) throw new Error('atlas/perabot tidak valid');

  const tugas: Promise<void>[] = [];
  const frame = {} as Record<Gerakan, Texture[]>;
  for (const nama of GERAKAN) {
    const g = atlas.gerakan[nama];
    const { w, h } = g.ukuran_frame;
    const info = g.arah.depan;
    tugas.push(muatTekstur(DASAR_MAGE + info.gambar).then((t) => void (frame[nama] = potongSheet(t, info.frame, w, h))));
  }
  let meja: Texture | undefined;
  let kursi: Texture | undefined;
  tugas.push(muatTekstur(DASAR + perabot.meja.depan.gambar).then((t) => void (meja = t)));
  tugas.push(muatTekstur(DASAR + perabot.kursi.depan.gambar).then((t) => void (kursi = t)));
  await Promise.all(tugas);
  if (!meja || !kursi) throw new Error('tekstur perabot tidak termuat');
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
