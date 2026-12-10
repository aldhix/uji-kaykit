import { extend, useTick } from '@pixi/react';
import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Arah, Status, Titik } from '../types/sprite';
import { berjalan, maju, pilih, selesaiKlip, urutanZ, type Alur } from './alur';
import { Karakter } from './Karakter';
import type { SpriteSiap } from './muat';
import { LEBAR_PETAK_PX as L, keLayar, tinggiPetak } from './proyeksi';
import { LANTAI_PETAK, buatRute } from './tata';

extend({ Container, Graphics, Sprite });

export interface Perintah {
  gerakan: Status;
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
  onStatus: (g: Status) => void;
  /** Elemen DOM yang diberi atribut data-jangkar (posisi jangkar Mage, koordinat dunia sebelum zoom). */
  penandaRef: RefObject<HTMLElement | null>;
}

interface SpriteDipakai {
  frame: Texture[];
  fps: number;
  ulang: boolean;
  jangkar: Titik;
  /** Berubah saat sprite berganti (arah jalan, cermin) agar Karakter dibuat ulang. */
  kunci: string;
}

/** Sprite untuk keadaan sekarang: jalan/keliling = sprite jalan menurut arah ruas; lainnya = sprite duduk menurut arah tampilan. */
function pilihSprite(sprite: SpriteSiap, alur: Alur, arah: Arah): SpriteDipakai {
  const { atlas, frame } = sprite;
  if (berjalan(alur.status)) {
    const g = atlas.gerakan.jalan;
    const a = alur.arahJalan;
    return { frame: frame.jalan[a], fps: g.fps, ulang: g.ulang, jangkar: g.arah[a].jangkar, kunci: `${a}-${alur.hadapKiri}` };
  }
  const g = atlas.gerakan[alur.status];
  return { frame: frame[alur.status][arah], fps: g.fps, ulang: g.ulang, jangkar: g.arah[arah].jangkar, kunci: arah };
}

/** Isi dunia PixiJS: lantai, kursi, Mage, meja. Urutan kedalaman menurut y petak. */
export function Dunia({ sprite, perintah, arah, skala, layar, pusat, onStatus, penandaRef }: Props) {
  const { atlas, perabot } = sprite;
  const rute = buatRute(perabot, arah);
  const ruteRef = useRef(rute);
  ruteRef.current = rute;
  const alurRef = useRef<Alur>(pilih(rute, 'jalan'));
  const [alur, setAlur] = useState<Alur>(alurRef.current);
  const wadahMage = useRef<Container>(null);
  const tampilRef = useRef({ skala, geserX: 0, geserY: 0 });
  tampilRef.current = {
    skala,
    geserX: Math.round(layar.lebar / 2 - pusat.x * skala),
    geserY: Math.round(layar.tinggi / 2 - pusat.y * skala),
  };
  const jangkarRef = useRef({ x: 0, y: 0 });
  const statusRef = useRef(onStatus);
  statusRef.current = onStatus;

  const tulisLayar = useCallback(() => {
    const { skala: k, geserX, geserY } = tampilRef.current;
    const { x, y } = jangkarRef.current;
    penandaRef.current?.setAttribute('data-jangkar-layar', `${Math.round(geserX + x * k)},${Math.round(geserY + y * k)}`);
  }, [penandaRef]);

  const taruh = useCallback((a: Alur) => {
    const w = wadahMage.current;
    if (!w) return;
    const p = keLayar({ x: a.posisi.x, y: a.posisi.y, z: 0 }, L);
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    w.position.set(x, y);
    w.zIndex = urutanZ(a, ruteRef.current).mage;
    jangkarRef.current = { x, y };
    penandaRef.current?.setAttribute('data-jangkar', `${x},${y}`);
    tulisLayar();
  }, [penandaRef, tulisLayar]);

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

  // Zoom atau ukuran layar berubah → posisi jangkar di layar ikut dihitung ulang.
  useEffect(tulisLayar, [skala, layar, pusat, tulisLayar]);

  useTick((t) => {
    const lama = alurRef.current;
    const baru = maju(ruteRef.current, lama, Math.min(t.deltaMS, 100) / 1000);
    if (baru === lama) return;
    if (baru.status !== lama.status || baru.ruas !== lama.ruas) ganti(baru);
    else {
      alurRef.current = baru;
      taruh(baru);
    }
  });

  const gambarLantai = useCallback((g: Graphics) => {
    g.clear();
    const { w, h } = LANTAI_PETAK;
    g.rect(0, 0, w * L, h * tinggiPetak(L)).fill({ color: 0xd9c9a8 });
    for (let i = 0; i <= w; i++) g.moveTo(i * L, 0).lineTo(i * L, h * tinggiPetak(L));
    for (let j = 0; j <= h; j++) g.moveTo(0, j * tinggiPetak(L)).lineTo(w * L, j * tinggiPetak(L));
    g.stroke({ width: 1, color: 0x8a7a5a, alpha: 0.5 });
  }, []);

  const s = L / atlas.px_per_petak;
  const { frame, fps, ulang, jangkar, kunci } = pilihSprite(sprite, alur, arah);
  const mejaPos = keLayar({ ...rute.meja, z: 0 }, L);
  const mx = Math.round(mejaPos.x);
  const my = Math.round(mejaPos.y);
  const z = urutanZ(alur, rute);

  return (
    <pixiContainer
      x={tampilRef.current.geserX}
      y={tampilRef.current.geserY}
      scale={skala}
      sortableChildren
    >
      <pixiGraphics draw={gambarLantai} zIndex={-1000} />
      <pixiSprite
        texture={sprite.kursi[arah]}
        anchor={perabot.kursi[arah].jangkar}
        x={mx}
        y={my}
        scale={s}
        zIndex={z.kursi}
        roundPixels
      />
      <Karakter
        key={`${alur.status}-${perintah.nomor}-${kunci}`}
        frame={frame}
        fps={fps}
        ulang={ulang}
        jangkar={jangkar}
        skala={s}
        cermin={alur.hadapKiri}
        onSelesai={() => ganti(selesaiKlip(alurRef.current))}
        wadahRef={wadahMage}
      />
      <pixiSprite
        texture={sprite.meja[arah]}
        anchor={perabot.meja[arah].jangkar}
        x={mx}
        y={my}
        scale={s}
        zIndex={z.meja}
        roundPixels
      />
    </pixiContainer>
  );
}
