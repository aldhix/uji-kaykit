import { describe, expect, it } from 'vitest';
import { GERAKAN, OBJEK_WAJIB } from '../types/model';
import { cekModel } from './model';

const KLIP = [...GERAKAN];
const OBJEK = [...OBJEK_WAJIB, 'Akar', 'mouse'];

describe('cekModel', () => {
  it('model lengkap → tidak ada yang kurang', () => {
    expect(cekModel(KLIP, OBJEK)).toEqual([]);
  });
  it('tanpa salah satu klip → gagal (nama klip dilaporkan)', () => {
    expect(cekModel(['diam', 'mengetik'], OBJEK)).toEqual(['berpikir']);
  });
  it('tanpa objek Karakter_Body → gagal', () => {
    expect(cekModel(KLIP, OBJEK.filter((o) => o !== 'Karakter_Body'))).toEqual(['Karakter_Body']);
  });
  it('glb kosong → semua kurang', () => {
    expect(cekModel([], [])).toHaveLength(GERAKAN.length + OBJEK_WAJIB.length);
  });
});
