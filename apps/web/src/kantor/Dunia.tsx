import { extend } from '@pixi/react';
import { Container, Graphics, Sprite } from 'pixi.js';
import { useCallback, useEffect, type RefObject } from 'react';
import type { Arah } from '../types/sprite';
import type { Perintah } from './alur';
import { Karakter } from './Karakter';
import type { SpriteSiap } from './muat';
import { LEBAR_PETAK_PX as L, keLayar, tinggiPetak } from './proyeksi';
import { LANTAI_PETAK, MEJA_PETAK, urutanZ } from './tata';

extend({ Container, Graphics, Sprite });

interface Props {
  sprite: SpriteSiap;
  perintah: Perintah;
  arah: Arah;
  skala: number;
  layar: { lebar: number; tinggi: number };
  pusat: { x: number; y: number };
  /** Elemen DOM yang diberi atribut data-jangkar (posisi jangkar Mage, koordinat dunia sebelum zoom). */
  penandaRef: RefObject<HTMLElement | null>;
}

/** Isi dunia PixiJS: lantai, kursi, Mage (duduk di meja), meja. Lapisan kursi < meja < Mage. */
export function Dunia({ sprite, perintah, arah, skala, layar, pusat, penandaRef }: Props) {
  const { atlas, perabot } = sprite;
  const geserX = Math.round(layar.lebar / 2 - pusat.x * skala);
  const geserY = Math.round(layar.tinggi / 2 - pusat.y * skala);
  const meja = keLayar({ ...MEJA_PETAK, z: 0 }, L);
  const mx = Math.round(meja.x);
  const my = Math.round(meja.y);

  // Posisi jangkar Mage untuk test: dunia (sebelum zoom) dan layar (setelah skala dan geser).
  useEffect(() => {
    penandaRef.current?.setAttribute('data-jangkar', `${mx},${my}`);
    penandaRef.current?.setAttribute('data-jangkar-layar', `${Math.round(geserX + mx * skala)},${Math.round(geserY + my * skala)}`);
  }, [penandaRef, mx, my, geserX, geserY, skala]);

  const gambarLantai = useCallback((g: Graphics) => {
    g.clear();
    const { w, h } = LANTAI_PETAK;
    g.rect(0, 0, w * L, h * tinggiPetak(L)).fill({ color: 0xd9c9a8 });
    for (let i = 0; i <= w; i++) g.moveTo(i * L, 0).lineTo(i * L, h * tinggiPetak(L));
    for (let j = 0; j <= h; j++) g.moveTo(0, j * tinggiPetak(L)).lineTo(w * L, j * tinggiPetak(L));
    g.stroke({ width: 1, color: 0x8a7a5a, alpha: 0.5 });
  }, []);

  const s = L / atlas.px_per_petak;
  const g = atlas.gerakan[perintah.gerakan];
  const z = urutanZ();

  return (
    <pixiContainer x={geserX} y={geserY} scale={skala} sortableChildren>
      <pixiGraphics draw={gambarLantai} zIndex={-1000} />
      <pixiSprite texture={sprite.kursi[arah]} anchor={perabot.kursi[arah].jangkar} x={mx} y={my} scale={s} zIndex={z.kursi} roundPixels />
      <Karakter
        key={`${perintah.nomor}-${arah}`}
        frame={sprite.frame[perintah.gerakan][arah]}
        fps={g.fps}
        jangkar={g.arah[arah].jangkar}
        skala={s}
        x={mx}
        y={my}
        zIndex={z.mage}
      />
      <pixiSprite texture={sprite.meja[arah]} anchor={perabot.meja[arah].jangkar} x={mx} y={my} scale={s} zIndex={z.meja} roundPixels />
    </pixiContainer>
  );
}
