import { GERAKAN, type Gerakan } from '../types/model';

/** Bagian AnimationAction three.js yang dipakai (agar logika bisa dites dengan aksi tiruan). */
export interface AksiLike<T> {
  reset(): T;
  play(): T;
  crossFadeTo(ke: T, detik: number, warp: boolean): T;
}

export const DURASI_BAUR = 0.3;

/** Memilih aksi aktif: gerakan baru berbaur dari yang lama; klik gerakan yang sama tidak mengubah apa pun (tetap jalan). */
export class PengendaliAksi<T extends AksiLike<T>> {
  aktif: Gerakan | null = null;

  constructor(private readonly aksi: Readonly<Record<Gerakan, T>>) {}

  mainkan(g: Gerakan): void {
    if (!GERAKAN.includes(g) || this.aktif === g) return;
    const baru = this.aksi[g];
    baru.reset().play();
    if (this.aktif) this.aksi[this.aktif].crossFadeTo(baru, DURASI_BAUR, false);
    this.aktif = g;
  }
}
