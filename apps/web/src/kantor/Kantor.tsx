import { Application } from '@pixi/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Arah, Gerakan } from '../types/sprite';
import { Dunia, type Perintah } from './Dunia';
import { useSprite, type SpriteSiap } from './muat';
import { LEBAR_PETAK_PX as L, keLayar, tinggiPetak } from './proyeksi';
import { gabung, kotakSprite, skalaMuat, type Kotak } from './tampilan';

interface Props {
  perintah: Perintah;
  arah: Arah;
  zoom: number;
  onStatus: (g: Gerakan) => void;
}

/** Kotak seluruh isi kantor (lantai, Mage di awal dan kursi, perabot, kedua arah) agar skala otomatis stabil. */
function kotakIsi(sprite: SpriteSiap): Kotak {
  const { atlas, perabot } = sprite;
  const s = L / atlas.px_per_petak;
  const ukuranMage = { w: atlas.ukuran_frame.w * s, h: atlas.ukuran_frame.h * s };
  const kotak: Kotak[] = [{ x: 0, y: 0, w: L, h: tinggiPetak(L) }];
  const kursi = keLayar({ ...perabot.kursi_petak, z: 0 }, L);
  const awal = keLayar({ ...perabot.awal_petak, z: 0 }, L);
  for (const a of ['depan', 'serong'] as const) {
    for (const g of ['jalan', 'duduk', 'mengetik'] as const) {
      const j = atlas.gerakan[g].arah[a].jangkar;
      kotak.push(kotakSprite(awal, ukuranMage, j), kotakSprite(kursi, ukuranMage, j));
    }
    for (const t of [sprite.meja[a], sprite.kursi[a]]) {
      const j = t === sprite.meja[a] ? perabot.meja[a].jangkar : perabot.kursi[a].jangkar;
      kotak.push(kotakSprite(kursi, { w: t.width * s, h: t.height * s }, j));
    }
  }
  return gabung(kotak);
}

/** Kanvas kantor. Atribut data-jangkar = posisi jangkar Mage (koordinat dunia, sebelum zoom). */
export function Kantor({ perintah, arah, zoom, onStatus }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const muat = useSprite();
  const [layar, setLayar] = useState({ lebar: 0, tinggi: 0 });

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    const ukur = () => setLayar({ lebar: el.clientWidth, tinggi: el.clientHeight });
    const amati = new ResizeObserver(ukur);
    amati.observe(el);
    ukur();
    return () => amati.disconnect();
  }, []);

  const siap = muat.tahap === 'siap' ? muat.sprite : null;
  const isi = useMemo(() => (siap ? kotakIsi(siap) : null), [siap]);
  const skala = isi ? skalaMuat(layar, isi) * zoom : zoom;
  const pusat = isi ? { x: isi.x + isi.w / 2, y: isi.y + isi.h / 2 } : { x: 0, y: 0 };

  return (
    <div ref={wadah} data-testid="kantor" style={{ position: 'absolute', inset: 0 }}>
      <Application
        resizeTo={wadah}
        background={0xf3f4f6}
        antialias
        resolution={window.devicePixelRatio || 1}
        autoDensity
      >
        {siap && (
          <Dunia
            sprite={siap}
            perintah={perintah}
            arah={arah}
            skala={skala}
            layar={layar}
            pusat={pusat}
            onStatus={onStatus}
            penandaRef={wadah}
          />
        )}
      </Application>
      {muat.tahap === 'gagal' && (
        <p role="alert" className="pesan-gagal">
          Sprite karakter gagal dimuat. Muat ulang halaman.
        </p>
      )}
    </div>
  );
}
