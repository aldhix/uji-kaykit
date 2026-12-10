import { describe, expect, it } from 'vitest';
import { LEBAR_PETAK_PX, SUDUT_KAMERA_DERAJAT, keLayar, tinggiPetak, urutanKedalaman } from './proyeksi';

// Angka acuan dihitung: sin 52° = 0.7880107536, cos 52° = 0.6156614753.
// Contoh keLayar di bawah juga dipakai test Python (apps/anim/scripts/kamera.py): harus sama.
describe('proyeksi petak', () => {
  it('konstanta', () => {
    expect(SUDUT_KAMERA_DERAJAT).toBe(52);
    expect(LEBAR_PETAK_PX).toBe(128);
  });

  it('tinggiPetak = L * sin 52°', () => {
    expect(tinggiPetak(128)).toBeCloseTo(100.8654, 3);
    expect(tinggiPetak(1)).toBeCloseTo(0.7880108, 6);
  });

  it('keLayar petak (1,1,0) dengan L=128', () => {
    const p = keLayar({ x: 1, y: 1, z: 0 }, 128);
    expect(p.x).toBeCloseTo(128, 3);
    expect(p.y).toBeCloseTo(100.8654, 3);
  });

  it('keLayar tinggi 1 petak naik ke atas layar (y negatif)', () => {
    const p = keLayar({ x: 0, y: 0, z: 1 }, 128);
    expect(p.x).toBeCloseTo(0, 3);
    expect(p.y).toBeCloseTo(-78.8046, 3);
  });

  it('urutanKedalaman: y lebih besar = di depan', () => {
    expect(urutanKedalaman(3)).toBeGreaterThan(urutanKedalaman(2));
    expect(urutanKedalaman(0)).toBeLessThan(urutanKedalaman(0.5));
  });
});
