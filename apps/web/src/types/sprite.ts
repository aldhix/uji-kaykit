// Tipe kontrak data sprite (file statis di public/sprites/). Satu sumber untuk kode dan test.
/** Gerakan Mage di kursi (sprite 512, berjangkar meja); urutan = urutan tombol. Semua berulang. */
export const GERAKAN = ['diam', 'mengetik', 'berpikir', 'angkat_tangan', 'selebrasi'] as const;
export type Gerakan = (typeof GERAKAN)[number];

/** Status Mage = gerakan yang sedang dimainkan. */
export type Status = Gerakan;

/** Arah pandang tampilan (kamera) dan arah gerakan. */
export const ARAH = ['depan', 'serong'] as const;
export type Arah = (typeof ARAH)[number];

/** Titik: jangkar = pecahan 0–1 pada gambar. */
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
  ukuran_frame: UkuranFrame;
  ulang: boolean;
  arah: Record<Arah, ArahAtlas>;
}

export interface Atlas {
  px_per_petak: number;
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
}
