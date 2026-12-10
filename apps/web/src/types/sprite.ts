// Tipe kontrak data sprite (file statis di public/sprites/). Satu sumber untuk kode dan test.
/** Gerakan di kursi (sprite 512, berjangkar meja): hanya arah depan/serong. */
export const GERAKAN_DUDUK = ['duduk', 'diam', 'mengetik', 'berpikir', 'angkat_tangan', 'selebrasi'] as const;
export type GerakanDuduk = (typeof GERAKAN_DUDUK)[number];

export const GERAKAN = ['jalan', ...GERAKAN_DUDUK] as const;
export type Gerakan = (typeof GERAKAN)[number];

/** Status Mage = gerakan di atlas + `keliling` (rute jalan, memakai sprite jalan). */
export type Status = Gerakan | 'keliling';

/** Arah pandang tampilan (kamera) dan arah gerakan duduk. */
export const ARAH = ['depan', 'serong'] as const;
export type Arah = (typeof ARAH)[number];

/** Arah sprite jalan; `samping` = hadap kanan (kiri = cermin di web). */
export const ARAH_JALAN = ['depan', 'serong', 'belakang', 'samping'] as const;
export type ArahJalan = (typeof ARAH_JALAN)[number];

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

export interface GerakanAtlas<A extends string> {
  fps: number;
  ukuran_frame: UkuranFrame;
  ulang: boolean;
  arah: Record<A, ArahAtlas>;
}

export interface Atlas {
  px_per_petak: number;
  gerakan: { jalan: GerakanAtlas<ArahJalan> } & Record<GerakanDuduk, GerakanAtlas<Arah>>;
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
