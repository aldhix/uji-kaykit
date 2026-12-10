import type { Gerakan, Titik } from '../types/sprite';

/** Kecepatan jalan Mage, petak per detik. */
export const KECEPATAN_PETAK = 0.35;

export interface Rute {
  awal: Titik;
  kursi: Titik;
}

/** Keadaan Mage. posisi = koordinat petak (dipetakan ke layar lewat proyeksi.ts). */
export interface Alur {
  status: Gerakan;
  posisi: Titik;
  /** Mage berjalan ke kiri → sprite serong dicerminkan. */
  hadapKiri: boolean;
}

export function mulai(rute: Rute): Alur {
  return pilih(rute, 'jalan');
}

/** Pilih gerakan: jalan = mulai dari titik awal; duduk/mengetik = langsung di kursi. Klik terakhir menang. */
export function pilih(rute: Rute, gerakan: Gerakan): Alur {
  if (gerakan === 'jalan') {
    return { status: 'jalan', posisi: rute.awal, hadapKiri: rute.kursi.x < rute.awal.x };
  }
  return { status: gerakan, posisi: rute.kursi, hadapKiri: false };
}

/** Maju `detik` detik. Sampai di kursi → status duduk. */
export function maju(rute: Rute, alur: Alur, detik: number): Alur {
  if (alur.status !== 'jalan') return alur;
  const dx = rute.kursi.x - alur.posisi.x;
  const dy = rute.kursi.y - alur.posisi.y;
  const sisa = Math.hypot(dx, dy);
  const langkah = KECEPATAN_PETAK * Math.max(0, detik);
  if (sisa <= langkah) return { status: 'duduk', posisi: rute.kursi, hadapKiri: false };
  const f = langkah / sisa;
  return { ...alur, posisi: { x: alur.posisi.x + dx * f, y: alur.posisi.y + dy * f } };
}

/** Klip selesai (hanya klip tidak berulang): duduk → mengetik. */
export function selesaiKlip(alur: Alur): Alur {
  return alur.status === 'duduk' ? { ...alur, status: 'mengetik' } : alur;
}

export const LABEL_STATUS: Record<Gerakan, string> = {
  jalan: 'Berjalan ke meja',
  duduk: 'Duduk',
  mengetik: 'Mengetik',
};
