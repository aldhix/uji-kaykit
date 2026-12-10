import { extend, useTick } from '@pixi/react';
import { Container, Graphics, Sprite } from 'pixi.js';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Arah, Gerakan } from '../types/sprite';
import { maju, pilih, selesaiKlip, type Alur, type Rute } from './alur';
import { Karakter } from './Karakter';
import type { SpriteSiap } from './muat';
import { LEBAR_PETAK_PX as L, keLayar, tinggiPetak, urutanKedalaman } from './proyeksi';

extend({ Container, Graphics, Sprite });

export interface Perintah {
  gerakan: Gerakan;
  /** Naik tiap klik, agar klik gerakan yang sama mengulang dari awal. */
  nomor: number;
}

interface Props {
  sprite: SpriteSiap;
  perintah: Perintah;
  arah: Arah;
  skala: number;
  layar: { lebar: number; tinggi: number };
  pusat: { x: number; y: number };
  onStatus: (g: Gerakan) => void;
  /** Elemen DOM yang diberi atribut data-jangkar (posisi jangkar Mage, koordinat dunia sebelum zoom). */
  penandaRef: RefObject<HTMLElement | null>;
}

/** Isi dunia PixiJS: lantai, kursi, Mage, meja. Urutan kedalaman menurut y petak. */
export function Dunia({ sprite, perintah, arah, skala, layar, pusat, onStatus, penandaRef }: Props) {
  const { atlas, perabot } = sprite;
  const rute: Rute = { awal: perabot.awal_petak, kursi: perabot.kursi_petak };
  const ruteRef = useRef(rute);
  ruteRef.current = rute;
  const alurRef = useRef<Alur>(pilih(rute, 'jalan'));
  const [alur, setAlur] = useState<Alur>(alurRef.current);
  const wadahMage = useRef<Container>(null);
  const statusRef = useRef(onStatus);
  statusRef.current = onStatus;

  const taruh = useCallback((a: Alur) => {
    const w = wadahMage.current;
    if (!w) return;
    const p = keLayar({ x: a.posisi.x, y: a.posisi.y, z: 0 }, L);
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    w.position.set(x, y);
    w.zIndex = urutanKedalaman(a.posisi.y);
    penandaRef.current?.setAttribute('data-jangkar', `${x},${y}`);
  }, [penandaRef]);

  const ganti = useCallback((a: Alur) => {
    alurRef.current = a;
    setAlur(a);
    statusRef.current(a.status);
  }, []);

  useEffect(() => {
    ganti(pilih(ruteRef.current, perintah.gerakan));
  }, [perintah, ganti]);

  // Karakter dibuat ulang saat gerakan/arah berganti → posisikan lagi wadah barunya.
  useEffect(() => taruh(alur), [alur, arah, perintah.nomor, taruh]);

  useTick((t) => {
    const lama = alurRef.current;
    const baru = maju(ruteRef.current, lama, Math.min(t.deltaMS, 100) / 1000);
    if (baru === lama) return;
    if (baru.status !== lama.status) ganti(baru);
    else {
      alurRef.current = baru;
      taruh(baru);
    }
  });

  const gambarLantai = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, L, tinggiPetak(L)).fill({ color: 0xd9c9a8 }).stroke({ width: 2, color: 0x8a7a5a });
  }, []);

  const s = L / atlas.px_per_petak;
  const gerakan = atlas.gerakan[alur.status];
  const info = gerakan.arah[arah];
  const kursiPos = keLayar({ ...perabot.kursi_petak, z: 0 }, L);
  const kx = Math.round(kursiPos.x);
  const ky = Math.round(kursiPos.y);

  return (
    <pixiContainer
      x={Math.round(layar.lebar / 2 - pusat.x * skala)}
      y={Math.round(layar.tinggi / 2 - pusat.y * skala)}
      scale={skala}
      sortableChildren
    >
      <pixiGraphics draw={gambarLantai} zIndex={-1000} />
      <pixiSprite
        texture={sprite.kursi[arah]}
        anchor={perabot.kursi[arah].jangkar}
        x={kx}
        y={ky}
        scale={s}
        zIndex={urutanKedalaman(perabot.kursi_petak.y - 0.02)}
        roundPixels
      />
      <Karakter
        key={`${alur.status}-${perintah.nomor}-${arah}`}
        frame={sprite.frame[alur.status][arah]}
        fps={gerakan.fps}
        ulang={gerakan.ulang}
        jangkar={info.jangkar}
        skala={s}
        cermin={alur.hadapKiri}
        onSelesai={() => ganti(selesaiKlip(alurRef.current))}
        wadahRef={wadahMage}
      />
      <pixiSprite
        texture={sprite.meja[arah]}
        anchor={perabot.meja[arah].jangkar}
        x={kx}
        y={ky}
        scale={s}
        zIndex={urutanKedalaman(perabot.kursi_petak.y + 0.02)}
        roundPixels
      />
    </pixiContainer>
  );
}
