import { describe, expect, it } from 'vitest';
import { GERAKAN } from '../types/sprite';
import { LABEL_STATUS, PERINTAH_AWAL, STATUS_AWAL, pilih } from './alur';
import { urutanZ } from './tata';

describe('alur Mage', () => {
  it('status awal = diam (sudah duduk), label "Duduk diam"', () => {
    expect(STATUS_AWAL).toBe('diam');
    expect(PERINTAH_AWAL.gerakan).toBe('diam');
    expect(LABEL_STATUS[PERINTAH_AWAL.gerakan]).toBe('Duduk diam');
  });

  it('klik beruntun: gerakan terakhir yang dipakai; klik yang sama mengulang (nomor naik)', () => {
    const akhir = (['mengetik', 'berpikir', 'selebrasi', 'angkat_tangan'] as const).reduce(pilih, PERINTAH_AWAL);
    expect(akhir.gerakan).toBe('angkat_tangan');
    expect(pilih(akhir, 'angkat_tangan').nomor).toBe(akhir.nomor + 1);
  });

  it('lapisan: kursi < meja < Mage', () => {
    const z = urutanZ();
    expect(z.kursi).toBeLessThan(z.meja);
    expect(z.meja).toBeLessThan(z.mage);
  });

  it('label status sesuai tabel plan, satu per gerakan', () => {
    expect(LABEL_STATUS).toEqual({
      diam: 'Duduk diam',
      mengetik: 'Mengetik',
      berpikir: 'Berpikir',
      angkat_tangan: 'Angkat tangan',
      selebrasi: 'Selebrasi',
    });
    expect(Object.keys(LABEL_STATUS)).toEqual([...GERAKAN]);
  });
});
