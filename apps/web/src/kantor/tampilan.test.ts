import { describe, expect, it } from 'vitest';
import { teksZoom, ubahZoom } from './tampilan';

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
  it('roda beruntun cepat berhenti di batas 0,5× dan 2×', () => {
    let z = 1;
    for (let i = 0; i < 20; i++) z = ubahZoom(z, 1);
    expect(z).toBe(2);
    for (let i = 0; i < 20; i++) z = ubahZoom(z, -1);
    expect(z).toBe(0.5);
  });
});
