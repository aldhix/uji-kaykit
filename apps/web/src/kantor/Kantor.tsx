import { Application } from '@pixi/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARAH, ARAH_JALAN, GERAKAN_DUDUK, type Arah, type Status } from '../types/sprite';
import { Dunia, type Perintah } from './Dunia';
import type { SpriteSiap, StatusMuat } from './muat';
import { LEBAR_PETAK_PX as L, keLayar, tinggiPetak } from './proyeksi';
import { LANTAI_PETAK, buatRute } from './tata';
import { gabung, kotakSprite, skalaMuat, type Kotak } from './tampilan';

interface Props {
  muat: StatusMuat;
  perintah: Perintah;
  arah: Arah;
  zoom: number;
  onStatus: (g: Status) => void;
}

/** Kotak seluruh isi kantor (lantai, Mage, perabot, kedua arah) agar skala otomatis stabil. */
function kotakIsi(sprite: SpriteSiap): Kotak {
  const { atlas, perabot } = sprite;
  const s = L / atlas.px_per_petak;
  const kotak: Kotak[] = [{ x: 0, y: 0, w: LANTAI_PETAK.w * L, h: LANTAI_PETAK.h * tinggiPetak(L) }];
  for (const a of ARAH) {
    const rute = buatRute(perabot, a);
    const meja = keLayar({ ...rute.meja, z: 0 }, L);
    const awal = keLayar({ ...rute.awal, z: 0 }, L);
    const { jalan } = atlas.gerakan;
    for (const aj of ARAH_JALAN) {
      kotak.push(kotakSprite(awal, { w: jalan.ukuran_frame.w * s, h: jalan.ukuran_frame.h * s }, jalan.arah[aj].jangkar));
    }
    for (const g of GERAKAN_DUDUK) {
      const { ukuran_frame: u, arah } = atlas.gerakan[g];
      kotak.push(kotakSprite(meja, { w: u.w * s, h: u.h * s }, arah[a].jangkar));
    }
    kotak.push(
      kotakSprite(meja, { w: sprite.meja[a].width * s, h: sprite.meja[a].height * s }, perabot.meja[a].jangkar),
      kotakSprite(meja, { w: sprite.kursi[a].width * s, h: sprite.kursi[a].height * s }, perabot.kursi[a].jangkar),
    );
  }
  return gabung(kotak);
}

/** Kanvas kantor. Atribut data-jangkar = posisi jangkar Mage (koordinat dunia, sebelum zoom); data-jangkar-layar = posisi di layar (relatif kanvas, setelah skala dan geser). */
export function Kantor({ muat, perintah, arah, zoom, onStatus }: Props) {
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
