import { describe, expect, it } from 'vitest';
import { arahRoda, gabung, kotakSprite, skalaMuat, teksZoom, ubahZoom } from './tampilan';

describe('zoom', () => {
  it('batas 0,5×–2×', () => {
    expect(ubahZoom(2, 1)).toBe(2);
    expect(ubahZoom(0.5, -1)).toBe(0.5);
    expect(ubahZoom(1, 1)).toBe(1.25);
    expect(ubahZoom(1, -1)).toBe(0.75);
  });
  it('teks zoom', () => {
    expect(teksZoom(1)).toBe('1,0×');
    expect(teksZoom(1.25)).toBe('1,25×');
  });
});

describe('zoom roda mouse', () => {
  it('arah roda: atas = +1, bawah = -1', () => {
    expect(arahRoda(-100)).toBe(1);
    expect(arahRoda(100)).toBe(-1);
    expect(arahRoda(0)).toBe(0);
  });
  it('roda beruntun cepat berhenti di batas 0,5× dan 2×', () => {
    let z = 1;
    for (let i = 0; i < 20; i++) z = ubahZoom(z, 1);
    expect(z).toBe(2);
    for (let i = 0; i < 20; i++) z = ubahZoom(z, -1);
    expect(z).toBe(0.5);
  });
});

describe('skala otomatis', () => {
  const isi = gabung([kotakSprite({ x: 100, y: 100 }, { w: 256, h: 256 }, { x: 0.5, y: 0.86 }), { x: 0, y: 0, w: 128, h: 100 }]);
  it('layar luas → 1 (tidak membesar)', () => {
    expect(skalaMuat({ lebar: 1280, tinggi: 700 }, isi)).toBe(1);
  });
  it('layar sempit → mengecil agar muat', () => {
    const s = skalaMuat({ lebar: 200, tinggi: 700 }, isi);
    expect(s).toBeLessThan(1);
    expect(isi.w * s).toBeLessThanOrEqual(200);
  });
  it('bingkai isi memenuhi ±92% kanvas (bingkai sprite punya tepi kosong → isi terlihat ±80%)', () => {
    const s = skalaMuat({ lebar: 1000, tinggi: 500 }, { x: 0, y: 0, w: 1000, h: 500 });
    expect(s).toBeCloseTo(0.92, 5);
  });
  it('ukuran belum diketahui → 1', () => {
    expect(skalaMuat({ lebar: 0, tinggi: 0 }, isi)).toBe(1);
  });
});
