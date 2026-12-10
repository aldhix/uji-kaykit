import { extend } from '@pixi/react';
import { Container, Sprite } from 'pixi.js';
import { useEffect, type RefObject } from 'react';
import type { Perintah } from './alur';
import { Karakter } from './Karakter';
import type { SpriteSiap } from './muat';
import { LEBAR_PETAK_PX as L, keLayar } from './proyeksi';
import { MEJA_PETAK, urutanZ } from './tata';

extend({ Container, Sprite });

interface Props {
  sprite: SpriteSiap;
  perintah: Perintah;
  skala: number;
  layar: { lebar: number; tinggi: number };
  pusat: { x: number; y: number };
  /** Elemen DOM yang diberi atribut data-jangkar (posisi jangkar Mage, koordinat dunia sebelum zoom). */
  penandaRef: RefObject<HTMLElement | null>;
}

/** Isi dunia PixiJS: meja, kursi, Mage (duduk). Lapisan meja < kursi < Mage, semua di titik dunia yang sama. */
export function Dunia({ sprite, perintah, skala, layar, pusat, penandaRef }: Props) {
  const { atlas, perabot } = sprite;
  const geserX = Math.round(layar.lebar / 2 - pusat.x * skala);
  const geserY = Math.round(layar.tinggi / 2 - pusat.y * skala);
  const titik = keLayar({ ...MEJA_PETAK, z: 0 }, L);
  const mx = Math.round(titik.x);
  const my = Math.round(titik.y);

  // Posisi jangkar Mage untuk test: dunia (sebelum zoom) dan layar (setelah skala dan geser).
  useEffect(() => {
    penandaRef.current?.setAttribute('data-jangkar', `${mx},${my}`);
    penandaRef.current?.setAttribute('data-jangkar-layar', `${Math.round(geserX + mx * skala)},${Math.round(geserY + my * skala)}`);
  }, [penandaRef, mx, my, geserX, geserY, skala]);

  const s = L / atlas.px_per_petak;
  const g = atlas.gerakan[perintah.gerakan];
  const z = urutanZ();

  return (
    <pixiContainer x={geserX} y={geserY} scale={skala} sortableChildren>
      <pixiSprite texture={sprite.meja} anchor={perabot.meja.depan.jangkar} x={mx} y={my} scale={s} zIndex={z.meja} />
      <pixiSprite texture={sprite.kursi} anchor={perabot.kursi.depan.jangkar} x={mx} y={my} scale={s} zIndex={z.kursi} />
      <Karakter
        key={perintah.nomor}
        frame={sprite.frame[perintah.gerakan]}
        fps={g.fps}
        jangkar={g.arah.depan.jangkar}
        skala={s}
        x={mx}
        y={my}
        zIndex={z.mage}
      />
    </pixiContainer>
  );
}
