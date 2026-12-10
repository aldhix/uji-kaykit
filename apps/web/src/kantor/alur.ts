import type { ArahJalan, Status, Titik } from '../types/sprite';
import { urutanKedalaman } from './proyeksi';

/** Kecepatan jalan Mage, petak per detik. */
export const KECEPATAN_PETAK = 0.8;

/** awal = titik mulai jalan; kursi = kaki Mage saat mulai duduk; meja = pusat meja (jangkar sprite duduk/mengetik). Semua petak. */
export interface Rute {
  awal: Titik;
  kursi: Titik;
  meja: Titik;
}

/** Keadaan Mage. posisi = petak: kaki saat jalan/keliling, pusat meja saat di kursi. */
export interface Alur {
  status: Status;
  posisi: Titik;
  /** Arah sprite jalan: serong, atau depan bila bergerak turun (keliling: samping/depan/belakang). */
  arahJalan: ArahJalan;
  /** Mage berjalan ke kiri → sprite dicerminkan. */
  hadapKiri: boolean;
  /** Keliling: indeks titik tujuan berikutnya di `titikKeliling` (0 di luar keliling). */
  ruas: number;
}

/** Perintah dari tombol: gerakan atlas atau `keliling`. */
export type Perintah = Status;

/** Jarak rute keliling dari titik kursi, petak (kanan, turun, kiri, naik, kembali). */
export const JARAK_KELILING = { x: 2.5, y: 2.5 };

/** Titik rute keliling relatif titik kursi `k`: k → kanan → turun → kiri → naik → k. */
export function titikKeliling(k: Titik): Titik[] {
  const { x, y } = JARAK_KELILING;
  return [k, { x: k.x + x, y: k.y }, { x: k.x + x, y: k.y + y }, { x: k.x - x, y: k.y + y }, { x: k.x - x, y: k.y }, k];
}

/** Arah sprite per ruas keliling: kanan = samping, kiri = samping cermin, turun = depan, naik = belakang. */
export function arahRuas(dx: number, dy: number): { arah: ArahJalan; kiri: boolean } {
  if (Math.abs(dx) >= Math.abs(dy)) return { arah: 'samping', kiri: dx < 0 };
  return { arah: dy > 0 ? 'depan' : 'belakang', kiri: false };
}

/** Jalan ke meja memakai sprite serong; depan bila bergerak (hampir) lurus ke arah kamera. */
export function arahJalan(dx: number, dy: number): ArahJalan {
  return dy > 0 && dy > 2 * Math.abs(dx) ? 'depan' : 'serong';
}

/** Status memakai sprite jalan (jalan ke meja atau keliling). */
export function berjalan(status: Status): status is 'jalan' | 'keliling' {
  return status === 'jalan' || status === 'keliling';
}

export function mulai(rute: Rute): Alur {
  return pilih(rute, 'jalan');
}

/** Pilih perintah: jalan = mulai dari titik awal; keliling = mulai di titik kursi; gerakan di kursi = langsung di meja. Klik terakhir menang. */
export function pilih(rute: Rute, perintah: Perintah): Alur {
  const dx = rute.kursi.x - rute.awal.x;
  const arah = arahJalan(dx, rute.kursi.y - rute.awal.y);
  if (perintah === 'jalan') {
    return { status: 'jalan', posisi: rute.awal, arahJalan: arah, hadapKiri: arah === 'serong' && dx < 0, ruas: 0 };
  }
  if (perintah === 'keliling') return ruasKeliling(rute, 1, rute.kursi);
  return { status: perintah, posisi: rute.meja, arahJalan: arah, hadapKiri: false, ruas: 0 };
}

function ruasKeliling(rute: Rute, ruas: number, dari: Titik): Alur {
  const tujuan = titikKeliling(rute.kursi)[ruas] ?? rute.kursi;
  const { arah, kiri } = arahRuas(tujuan.x - dari.x, tujuan.y - dari.y);
  return { status: 'keliling', posisi: dari, arahJalan: arah, hadapKiri: kiri, ruas };
}

function duduk(rute: Rute, alur: Alur): Alur {
  return { ...alur, status: 'duduk', posisi: rute.meja, hadapKiri: false, ruas: 0 };
}

/** Maju `detik` detik. Jalan: sampai di titik duduk → duduk. Keliling: lewati titik belok, titik terakhir (kursi) → duduk. */
export function maju(rute: Rute, alur: Alur, detik: number): Alur {
  if (!berjalan(alur.status)) return alur;
  let kini = alur;
  let sisa = KECEPATAN_PETAK * Math.max(0, detik);
  for (let putaran = 0; putaran < 10; putaran++) {
    const tujuan = kini.status === 'keliling' ? (titikKeliling(rute.kursi)[kini.ruas] ?? rute.kursi) : rute.kursi;
    const dx = tujuan.x - kini.posisi.x;
    const dy = tujuan.y - kini.posisi.y;
    const jarak = Math.hypot(dx, dy);
    if (jarak > sisa) {
      const f = sisa / jarak;
      return { ...kini, posisi: { x: kini.posisi.x + dx * f, y: kini.posisi.y + dy * f } };
    }
    if (kini.status === 'jalan' || kini.ruas >= titikKeliling(rute.kursi).length - 1) return duduk(rute, kini);
    sisa -= jarak;
    kini = ruasKeliling(rute, kini.ruas + 1, tujuan);
  }
  return kini;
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
    mage: berjalan(alur.status) ? urutanKedalaman(alur.posisi.y) : meja + 0.01,
  };
}

export const LABEL_STATUS: Record<Status, string> = {
  jalan: 'Berjalan ke meja',
  keliling: 'Jalan keliling',
  duduk: 'Duduk',
  diam: 'Duduk diam',
  mengetik: 'Mengetik',
  berpikir: 'Berpikir',
  angkat_tangan: 'Angkat tangan',
  selebrasi: 'Selebrasi',
};
