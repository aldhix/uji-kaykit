// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Group } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SisiKamera, StatusMuat } from '../types/model';
import { PERINTAH_AWAL } from './alur';

const h = vi.hoisted(() => ({
  adegan: [] as { lepas: ReturnType<typeof vi.fn>; aturKamera: ReturnType<typeof vi.fn>; sisiAwal: string }[],
  gagalBuat: false,
  lepasRoda: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock('./adegan3d', () => ({
  Adegan3D: class {
    lepas = vi.fn();
    mainkan = vi.fn();
    aturZoom = vi.fn();
    aturKamera = vi.fn();
    ukuranUlang = vi.fn();
    sisiAwal: string;
    constructor(_wadah: unknown, _model: unknown, sisi: string) {
      this.sisiAwal = sisi;
      if (h.gagalBuat) throw new Error('WebGL tidak tersedia');
      h.adegan.push(this);
    }
  },
}));
vi.mock('./roda', () => ({ pasangRodaZoom: vi.fn(() => h.lepasRoda) }));

import { Kantor } from './Kantor';

const siap: StatusMuat = { tahap: 'siap', model: { scene: new Group(), animations: [] } };
const noop = () => undefined;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  h.adegan.length = 0;
  h.gagalBuat = false;
  h.lepasRoda.mockClear();
  h.disconnect.mockClear();
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect = h.disconnect;
  };
});
afterEach(() => vi.restoreAllMocks());

describe('Kantor', () => {
  it('unmount: adegan dilepas 1×, ResizeObserver diputus, listener roda dilepas', () => {
    const akar = createRoot(document.createElement('div'));
    act(() => akar.render(<Kantor muat={siap} perintah={PERINTAH_AWAL} zoom={1} kamera="depan" onZoom={noop} onGagal={noop} />));
    expect(h.adegan).toHaveLength(1);
    act(() => akar.unmount());
    expect(h.adegan[0]?.lepas).toHaveBeenCalledTimes(1);
    expect(h.disconnect).toHaveBeenCalledTimes(1);
    expect(h.lepasRoda).toHaveBeenCalledTimes(1);
  });

  it('adegan gagal dibuat (WebGL): onGagal dipanggil, tanpa adegan', () => {
    h.gagalBuat = true;
    const onGagal = vi.fn();
    const akar = createRoot(document.createElement('div'));
    act(() => akar.render(<Kantor muat={siap} perintah={PERINTAH_AWAL} zoom={1} kamera="depan" onZoom={noop} onGagal={onGagal} />));
    expect(onGagal).toHaveBeenCalledTimes(1);
    expect(h.adegan).toHaveLength(0);
    act(() => akar.unmount());
  });

  it('prop kamera berubah: aturKamera dipanggil, adegan tidak dibuat ulang', () => {
    const akar = createRoot(document.createElement('div'));
    const buat = (kamera: SisiKamera) => <Kantor muat={siap} perintah={PERINTAH_AWAL} zoom={1} kamera={kamera} onZoom={noop} onGagal={noop} />;
    act(() => akar.render(buat('depan')));
    expect(h.adegan[0]?.aturKamera).toHaveBeenLastCalledWith('depan');
    act(() => akar.render(buat('belakang')));
    expect(h.adegan).toHaveLength(1);
    expect(h.adegan[0]?.aturKamera).toHaveBeenLastCalledWith('belakang');
    expect(h.adegan[0]?.lepas).not.toHaveBeenCalled();
    act(() => akar.unmount());
  });

  it('model baru: adegan lama dilepas, adegan baru memakai kamera terbaru', () => {
    const akar = createRoot(document.createElement('div'));
    const buat = (kamera: SisiKamera, muat: StatusMuat) => <Kantor muat={muat} perintah={PERINTAH_AWAL} zoom={1} kamera={kamera} onZoom={noop} onGagal={noop} />;
    act(() => akar.render(buat('belakang', siap)));
    act(() => akar.render(buat('depan', siap)));
    act(() => akar.render(buat('depan', { tahap: 'siap', model: { scene: new Group(), animations: [] } })));
    expect(h.adegan).toHaveLength(2);
    expect(h.adegan[0]?.lepas).toHaveBeenCalledTimes(1);
    expect(h.adegan[1]?.sisiAwal).toBe('depan'); // sisi dikirim lewat konstruktor, bukan aturKamera
    act(() => akar.unmount());
  });
});
