import { describe, expect, it } from 'vitest';
import { GERAKAN } from '../types/model';
import { LABEL_STATUS, PERINTAH_AWAL, STATUS_AWAL, pilih } from './alur';

describe('alur karakter', () => {
  it('status awal = diam (sudah duduk), label "Duduk diam"', () => {
    expect(STATUS_AWAL).toBe('diam');
    expect(PERINTAH_AWAL.gerakan).toBe('diam');
    expect(LABEL_STATUS[PERINTAH_AWAL.gerakan]).toBe('Duduk diam');
  });

  it('klik beruntun: gerakan terakhir yang dipakai; klik yang sama mengulang (nomor naik)', () => {
    const akhir = (['mengetik', 'berpikir', 'diam', 'mengetik'] as const).reduce(pilih, PERINTAH_AWAL);
    expect(akhir.gerakan).toBe('mengetik');
    expect(pilih(akhir, 'mengetik').nomor).toBe(akhir.nomor + 1);
  });

  it('label status sesuai tabel plan, satu per gerakan', () => {
    expect(LABEL_STATUS).toEqual({
      diam: 'Duduk diam',
      mengetik: 'Mengetik',
      berpikir: 'Berpikir',
    });
    expect(Object.keys(LABEL_STATUS)).toEqual([...GERAKAN]);
  });
});
