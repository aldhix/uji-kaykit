import { Application, extend } from '@pixi/react';
import { Assets, Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BAWAH_TENGAH, bacaJangkar, type Jangkar } from './jangkar';
import { LEBAR_PETAK_PX, keLayar, tinggiPetak, urutanKedalaman } from './proyeksi';

extend({ Container, Graphics, Sprite });

const L = LEBAR_PETAK_PX;
const URL_MEJA = '/sprites/meja.png';
const URL_MEJA_JANGKAR = '/sprites/meja.json';

/** Satu komponen PixiJS: satu petak lantai + sprite meja. Titik (0,0) petak = pusat dunia. */
export function Kantor() {
  const wadah = useRef<HTMLDivElement>(null);
  const [mejaTekstur, setMejaTekstur] = useState<Texture | null>(null);
  const [mejaJangkar, setMejaJangkar] = useState<Jangkar>(BAWAH_TENGAH);
  const [mejaGagal, setMejaGagal] = useState(false);
  const [ukuran, setUkuran] = useState({ lebar: 0, tinggi: 0 });

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    const amati = new ResizeObserver(() => setUkuran({ lebar: el.clientWidth, tinggi: el.clientHeight }));
    amati.observe(el);
    setUkuran({ lebar: el.clientWidth, tinggi: el.clientHeight });
    return () => amati.disconnect();
  }, []);

  useEffect(() => {
    let batal = false;
    void Promise.all([
      Assets.load<Texture>(URL_MEJA),
      fetch(URL_MEJA_JANGKAR)
        .then((r) => (r.ok ? (r.json() as Promise<unknown>) : null))
        .catch(() => null),
    ])
      .then(([t, j]) => {
        if (batal) return;
        setMejaJangkar(bacaJangkar(j));
        setMejaTekstur(t);
      })
      .catch(() => {
        if (!batal) setMejaGagal(true);
      });
    return () => {
      batal = true;
    };
  }, []);

  const gambarPetak = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, L, tinggiPetak(L)).fill({ color: 0xd9c9a8 }).stroke({ width: 2, color: 0x8a7a5a });
  }, []);

  const tengah = keLayar({ x: 0.5, y: 0.5, z: 0 }, L);

  return (
    <div ref={wadah} data-testid="kantor" style={{ position: 'absolute', inset: 0 }}>
      <Application resizeTo={wadah} background={0xf3f4f6} antialias>
        <pixiContainer x={ukuran.lebar / 2 - L / 2} y={ukuran.tinggi / 2 - tinggiPetak(L) / 2} sortableChildren>
          <pixiGraphics draw={gambarPetak} />
          {mejaTekstur && (
            <pixiSprite
              texture={mejaTekstur}
              anchor={mejaJangkar}
              x={tengah.x}
              y={tengah.y}
              zIndex={urutanKedalaman(0.5)}
            />
          )}
        </pixiContainer>
      </Application>
      {mejaGagal && (
        <p role="alert" className="pesan-gagal">
          Gambar meja gagal dimuat. Muat ulang halaman.
        </p>
      )}
    </div>
  );
}
