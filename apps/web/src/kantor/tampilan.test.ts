import { describe, expect, it } from 'vitest';
import { gabung, kotakSprite, skalaMuat, teksZoom, ubahZoom } from './tampilan';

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
  it('ukuran belum diketahui → 1', () => {
    expect(skalaMuat({ lebar: 0, tinggi: 0 }, isi)).toBe(1);
  });
});
