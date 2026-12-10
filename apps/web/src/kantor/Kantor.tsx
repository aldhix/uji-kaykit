import { Application } from '@pixi/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GERAKAN } from '../types/sprite';
import type { Perintah } from './alur';
import { Dunia } from './Dunia';
import type { SpriteSiap, StatusMuat } from './muat';
import { LEBAR_PETAK_PX as L, keLayar } from './proyeksi';
import { MEJA_PETAK } from './tata';
import { arahRoda, gabung, kotakSprite, skalaMuat, type Kotak } from './tampilan';

interface Props {
  muat: StatusMuat;
  perintah: Perintah;
  zoom: number;
  /** Langkah zoom dari roda mouse (+1 perbesar, −1 perkecil). */
  onZoom: (arah: 1 | -1) => void;
}

/** Kotak seluruh isi (meja, kursi, semua gerakan Mage) agar skala otomatis stabil. */
function kotakIsi(sprite: SpriteSiap): Kotak {
  const { atlas, perabot } = sprite;
  const s = L / atlas.px_per_petak;
  const titik = keLayar({ ...MEJA_PETAK, z: 0 }, L);
  const kotak: Kotak[] = [
    kotakSprite(titik, { w: sprite.meja.width * s, h: sprite.meja.height * s }, perabot.meja.depan.jangkar),
    kotakSprite(titik, { w: sprite.kursi.width * s, h: sprite.kursi.height * s }, perabot.kursi.depan.jangkar),
  ];
  for (const g of GERAKAN) {
    const { ukuran_frame: u, arah } = atlas.gerakan[g];
    kotak.push(kotakSprite(titik, { w: u.w * s, h: u.h * s }, arah.depan.jangkar));
  }
  return gabung(kotak);
}

/** Kanvas kantor. Atribut data-jangkar = posisi jangkar Mage (koordinat dunia, sebelum zoom); data-jangkar-layar = posisi di layar (relatif kanvas, setelah skala dan geser). */
export function Kantor({ muat, perintah, zoom, onZoom }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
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

  // Roda mouse = zoom satu langkah per event; passive: false agar halaman tidak ikut bergulir.
  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      const arah = arahRoda(e.deltaY);
      if (arah !== 0) onZoom(arah);
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, [onZoom]);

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
            skala={skala}
            layar={layar}
            pusat={pusat}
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
