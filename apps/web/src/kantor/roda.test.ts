import { describe, expect, it, vi } from 'vitest';
import { kumpulRoda, LANGKAH_RODA_PX, pasangRodaZoom } from './roda';

/** Event roda tiruan (Node tanpa DOM): hanya deltaY + preventDefault yang dipakai. */
function roda(deltaY: number): Event {
  const e = new Event('wheel', { cancelable: true });
  Object.defineProperty(e, 'deltaY', { value: deltaY });
  return e;
}

describe('kumpulRoda', () => {
  it('satu klik roda mouse (±100 px) = satu langkah', () => {
    expect(kumpulRoda(0, -LANGKAH_RODA_PX)).toEqual({ sisa: 0, arah: 1 });
    expect(kumpulRoda(0, LANGKAH_RODA_PX)).toEqual({ sisa: 0, arah: -1 });
  });
  it('gulir kecil trackpad dikumpulkan dulu, baru satu langkah', () => {
    let k = { sisa: 0, arah: 0 as -1 | 0 | 1 };
    const arah: number[] = [];
    for (let i = 0; i < 10; i++) {
      k = kumpulRoda(k.sisa, -15);
      arah.push(k.arah);
    }
    expect(arah.filter((a) => a !== 0)).toEqual([1]); // 150 px → 1 langkah, sisa 50
    expect(k.sisa).toBe(-50);
  });
  it('ganti arah gulir membuang sisa arah lama', () => {
    expect(kumpulRoda(-90, 20)).toEqual({ sisa: 20, arah: 0 });
  });
});

describe('pasangRodaZoom', () => {
  it('memanggil onZoom, mencegah gulir halaman, dan berhenti setelah dilepas', () => {
    const el = new EventTarget();
    const onZoom = vi.fn();
    const lepas = pasangRodaZoom(el, onZoom);
    const e = roda(-100);
    el.dispatchEvent(e);
    expect(onZoom).toHaveBeenCalledWith(1);
    expect(e.defaultPrevented).toBe(true);
    lepas();
    el.dispatchEvent(roda(-100));
    expect(onZoom).toHaveBeenCalledTimes(1);
  });
  it('listener dipasang non-pasif dan dilepas dengan fungsi yang sama', () => {
    const el = new EventTarget();
    const pasang = vi.spyOn(el, 'addEventListener');
    const copot = vi.spyOn(el, 'removeEventListener');
    pasangRodaZoom(el, vi.fn())();
    expect(pasang).toHaveBeenCalledWith('wheel', expect.any(Function), { passive: false });
    expect(copot).toHaveBeenCalledWith('wheel', pasang.mock.calls[0]?.[1]);
  });
});
