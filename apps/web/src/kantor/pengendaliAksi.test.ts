import { describe, expect, it } from 'vitest';
import { GERAKAN, type Gerakan } from '../types/model';
import { DURASI_BAUR, PengendaliAksi, type AksiLike } from './pengendaliAksi';

/** Aksi tiruan: mencatat bobot tujuan (1 = tampil penuh, 0 = memudar keluar) dan jumlah reset. */
class AksiTiruan implements AksiLike<AksiTiruan> {
  bobot = 0;
  jalan = false;
  reset_ = 0;
  baur: number[] = [];
  reset() { this.reset_++; this.bobot = 1; return this; }
  play() { this.jalan = true; return this; }
  crossFadeTo(ke: AksiTiruan, detik: number) { this.baur.push(detik); this.bobot = 0; ke.bobot = 1; return this; }
}

function buat() {
  const aksi = Object.fromEntries(GERAKAN.map((g) => [g, new AksiTiruan()])) as Record<Gerakan, AksiTiruan>;
  return { aksi, p: new PengendaliAksi(aksi) };
}

describe('PengendaliAksi', () => {
  it('klip pertama langsung main tanpa baur', () => {
    const { aksi, p } = buat();
    p.mainkan('diam');
    expect(p.aktif).toBe('diam');
    expect(aksi.diam.jalan).toBe(true);
    expect(aksi.diam.baur).toEqual([]);
  });

  it('ganti gerakan: yang lama memudar 0,3 detik ke yang baru', () => {
    const { aksi, p } = buat();
    p.mainkan('berpikir');
    p.mainkan('mengetik');
    expect(aksi.berpikir.baur).toEqual([DURASI_BAUR]);
    expect(DURASI_BAUR).toBe(0.3);
    expect(aksi.mengetik.bobot).toBe(1);
  });

  it('klik cepat Diam→Mengetik→Berpikir → akhir Berpikir, hanya satu aksi bobot penuh', () => {
    const { aksi, p } = buat();
    p.mainkan('diam');
    p.mainkan('mengetik');
    p.mainkan('berpikir');
    expect(p.aktif).toBe('berpikir');
    expect(GERAKAN.filter((g) => aksi[g].bobot === 1)).toEqual(['berpikir']);
  });

  it('klik gerakan yang sama: tetap jalan, tidak di-reset atau dibaurkan ke dirinya', () => {
    const { aksi, p } = buat();
    p.mainkan('mengetik');
    p.mainkan('mengetik');
    expect(p.aktif).toBe('mengetik');
    expect(aksi.mengetik.jalan).toBe(true);
    expect(aksi.mengetik.bobot).toBe(1);
    expect(aksi.mengetik.reset_).toBe(1);
    expect(aksi.mengetik.baur).toEqual([]);
  });
});
