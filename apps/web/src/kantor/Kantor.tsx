import { Application, extend } from '@pixi/react';
import { Assets, Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LEBAR_PETAK_PX, keLayar, tinggiPetak, urutanKedalaman } from './proyeksi';

extend({ Container, Graphics, Sprite });

const L = LEBAR_PETAK_PX;
const URL_MEJA = '/sprites/meja.png';

/** Satu komponen PixiJS: satu petak lantai + sprite meja. Titik (0,0) petak = pusat dunia. */
export function Kantor() {
  const wadah = useRef<HTMLDivElement>(null);
  const [mejaTekstur, setMejaTekstur] = useState<Texture | null>(null);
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
    void Assets.load<Texture>(URL_MEJA).then((t) => {
      if (!batal) setMejaTekstur(t);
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
              anchor={{ x: 0.5, y: 1 }}
              x={tengah.x}
              y={tengah.y}
              zIndex={urutanKedalaman(0.5)}
            />
          )}
        </pixiContainer>
      </Application>
    </div>
  );
}
