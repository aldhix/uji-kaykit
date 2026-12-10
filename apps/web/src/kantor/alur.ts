import type { Arah, Gerakan, Titik } from '../types/sprite';
import { urutanKedalaman } from './proyeksi';

/** Kecepatan jalan Mage, petak per detik. */
export const KECEPATAN_PETAK = 0.8;

/** awal = titik mulai jalan; kursi = kaki Mage saat mulai duduk; meja = pusat meja (jangkar sprite duduk/mengetik). Semua petak. */
export interface Rute {
  awal: Titik;
  kursi: Titik;
  meja: Titik;
}

/** Keadaan Mage. posisi = petak: kaki saat jalan, pusat meja saat duduk/mengetik. */
export interface Alur {
  status: Gerakan;
  posisi: Titik;
  /** Arah sprite jalan: serong, atau depan bila bergerak turun. */
  arahJalan: Arah;
  /** Mage berjalan ke kiri (serong) → sprite dicerminkan. */
  hadapKiri: boolean;
}

/** Jalan memakai sprite serong; depan bila bergerak (hampir) lurus ke arah kamera. */
export function arahJalan(dx: number, dy: number): Arah {
  return dy > 0 && dy > 2 * Math.abs(dx) ? 'depan' : 'serong';
}

export function mulai(rute: Rute): Alur {
  return pilih(rute, 'jalan');
}

/** Pilih gerakan: jalan = mulai dari titik awal; duduk/mengetik = langsung di meja. Klik terakhir menang. */
export function pilih(rute: Rute, gerakan: Gerakan): Alur {
  const dx = rute.kursi.x - rute.awal.x;
  const arah = arahJalan(dx, rute.kursi.y - rute.awal.y);
  if (gerakan === 'jalan') {
    return { status: 'jalan', posisi: rute.awal, arahJalan: arah, hadapKiri: arah === 'serong' && dx < 0 };
  }
  return { status: gerakan, posisi: rute.meja, arahJalan: arah, hadapKiri: false };
}

/** Maju `detik` detik. Sampai di titik duduk → status duduk (posisi = meja). */
export function maju(rute: Rute, alur: Alur, detik: number): Alur {
  if (alur.status !== 'jalan') return alur;
  const dx = rute.kursi.x - alur.posisi.x;
  const dy = rute.kursi.y - alur.posisi.y;
  const sisa = Math.hypot(dx, dy);
  const langkah = KECEPATAN_PETAK * Math.max(0, detik);
  if (sisa <= langkah) return { ...alur, status: 'duduk', posisi: rute.meja, hadapKiri: false };
  const f = langkah / sisa;
  return { ...alur, posisi: { x: alur.posisi.x + dx * f, y: alur.posisi.y + dy * f } };
}

/** Klip selesai (hanya klip tidak berulang): duduk → mengetik. */
export function selesaiKlip(alur: Alur): Alur {
  return alur.status === 'duduk' ? { ...alur, status: 'mengetik' } : alur;
}

/** zIndex: kursi (di belakang titik duduk) < meja < Mage saat duduk/mengetik; Mage berjalan diurutkan menurut y. */
export function urutanZ(alur: Alur, rute: Rute): { kursi: number; meja: number; mage: number } {
  const meja = urutanKedalaman(rute.meja.y);
  return {
    kursi: urutanKedalaman(rute.kursi.y) - 0.01,
    meja,
    mage: alur.status === 'jalan' ? urutanKedalaman(alur.posisi.y) : meja + 0.01,
  };
}

export const LABEL_STATUS: Record<Gerakan, string> = {
  jalan: 'Berjalan ke meja',
  duduk: 'Duduk',
  mengetik: 'Mengetik',
};
