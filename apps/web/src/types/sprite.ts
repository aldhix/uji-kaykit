// Tipe kontrak data sprite (file statis di public/sprites/). Satu sumber untuk kode dan test.
export const GERAKAN = ['jalan', 'duduk', 'mengetik'] as const;
export type Gerakan = (typeof GERAKAN)[number];

export const ARAH = ['depan', 'serong'] as const;
export type Arah = (typeof ARAH)[number];

/** Titik pada gambar, pecahan 0–1. */
export interface Titik {
  x: number;
  y: number;
}

export interface UkuranFrame {
  w: number;
  h: number;
}

export interface ArahAtlas {
  gambar: string;
  frame: number;
  jangkar: Titik;
}

export interface GerakanAtlas {
  fps: number;
  ulang: boolean;
  arah: Record<Arah, ArahAtlas>;
}

export interface Atlas {
  px_per_petak: number;
  ukuran_frame: UkuranFrame;
  gerakan: Record<Gerakan, GerakanAtlas>;
}

export interface GambarPerabot {
  gambar: string;
  jangkar: Titik;
}

export type PerabotArah = Record<Arah, GambarPerabot>;

export interface Perabot {
  meja: PerabotArah;
  kursi: PerabotArah;
  kursi_petak: Titik;
  awal_petak: Titik;
}
