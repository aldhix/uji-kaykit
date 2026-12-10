// Tipe kontrak data sprite (file statis di public/sprites/). Satu sumber untuk kode dan test.
export const GERAKAN = ['jalan', 'duduk', 'mengetik'] as const;
export type Gerakan = (typeof GERAKAN)[number];

export const ARAH = ['depan', 'serong'] as const;
export type Arah = (typeof ARAH)[number];

/** Titik: jangkar = pecahan 0–1 pada gambar; titik_duduk = petak (boleh negatif). */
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
  /** Posisi kaki Mage saat mulai duduk, petak relatif terhadap posisi meja (y + = ke arah kamera). */
  titik_duduk: Record<Arah, Titik>;
}
