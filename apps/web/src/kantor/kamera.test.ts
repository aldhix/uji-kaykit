import { describe, expect, it } from 'vitest';
import { arahKamera } from './kamera';

describe('arahKamera', () => {
  it('belakang = nilai F04 (kamera Blender X 55°, Z 45°, cahaya (-3, 6, 4))', () => {
    const b = arahKamera('belakang');
    const r = (d: number) => (d * Math.PI) / 180;
    expect(b.arah.x).toBeCloseTo(-Math.sin(r(45)) * Math.sin(r(55)));
    expect(b.arah.y).toBeCloseTo(-Math.cos(r(55)));
    expect(b.arah.z).toBeCloseTo(-Math.cos(r(45)) * Math.sin(r(55)));
    expect(b.atas.x).toBeCloseTo(-Math.sin(r(45)) * Math.cos(r(55)));
    expect(b.atas.y).toBeCloseTo(Math.sin(r(55)));
    expect(b.atas.z).toBeCloseTo(-Math.cos(r(45)) * Math.cos(r(55)));
    expect(b.cahaya.toArray()).toEqual([-3, 6, 4]);
  });

  it('depan = belakang dengan X dan Z dibalik; cahaya ikut dibalik', () => {
    const b = arahKamera('belakang');
    const d = arahKamera('depan');
    for (const k of ['arah', 'atas'] as const) {
      expect(d[k].x).toBeCloseTo(-b[k].x);
      expect(d[k].y).toBeCloseTo(b[k].y);
      expect(d[k].z).toBeCloseTo(-b[k].z);
    }
    expect(d.cahaya.toArray()).toEqual([3, 6, -4]);
  });

  it('tiap panggilan memberi objek baru (aman diubah pemanggil)', () => {
    expect(arahKamera('depan').arah).not.toBe(arahKamera('depan').arah);
  });
});
