import { describe, expect, it } from 'vitest';
import { bacaJangkar } from './jangkar';

describe('bacaJangkar', () => {
  it('membaca jangkar kaki dari JSON hasil Blender', () => {
    expect(bacaJangkar({ jangkar: { x: 0.5, y: 0.6515 } })).toEqual({ x: 0.5, y: 0.6515 });
  });

  it('JSON rusak → jangkar bawah-tengah, sprite tetap tampil', () => {
    expect(bacaJangkar({ jangkar: { x: 'a' } })).toEqual({ x: 0.5, y: 1 });
    expect(bacaJangkar(null)).toEqual({ x: 0.5, y: 1 });
  });
});
