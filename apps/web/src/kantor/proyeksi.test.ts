import { describe, expect, it } from 'vitest';
import { LEBAR_PETAK_PX, keLayar, urutanKedalaman } from './proyeksi';

// Titik contoh yang sama dengan test Python (apps/anim/scripts/kamera.py).
describe('proyeksi petak (X 55°, Z 45°)', () => {
  const L = 512;
  const kasus: [string, { x: number; y: number; z: number }, number, number][] = [
    ['asal', { x: 0, y: 0, z: 0 }, 0, 0],
    ['(1,0,0)', { x: 1, y: 0, z: 0 }, 362.0387, 207.6569],
    ['(0,1,0)', { x: 0, y: 1, z: 0 }, -362.0387, 207.6569],
    ['(0,0,1) naik = y layar negatif', { x: 0, y: 0, z: 1 }, 0, -419.4058],
    ['(2,-1,0.5)', { x: 2, y: -1, z: 0.5 }, 1086.116, -2.0461],
  ];
  it('L = 512', () => expect(LEBAR_PETAK_PX).toBe(L));
  for (const [nama, t, x, y] of kasus) {
    it(`keLayar ${nama}`, () => {
      const p = keLayar(t, L);
      expect(Math.abs(p.x - x)).toBeLessThan(1e-3);
      expect(Math.abs(p.y - y)).toBeLessThan(1e-3);
    });
  }
  it('urutanKedalaman: x + y lebih besar = di depan', () => {
    expect(urutanKedalaman(1, 2)).toBeGreaterThan(urutanKedalaman(1, 1));
    expect(urutanKedalaman(0, 0)).toBeLessThan(urutanKedalaman(0.5, 0));
  });
});
