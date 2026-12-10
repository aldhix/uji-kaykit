// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Group } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StatusMuat } from '../types/model';
import { PERINTAH_AWAL } from './alur';

const h = vi.hoisted(() => ({
  adegan: [] as { lepas: ReturnType<typeof vi.fn> }[],
  gagalBuat: false,
  lepasRoda: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock('./adegan3d', () => ({
  Adegan3D: class {
    lepas = vi.fn();
    mainkan = vi.fn();
    aturZoom = vi.fn();
    ukuranUlang = vi.fn();
    constructor() {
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
    act(() => akar.render(<Kantor muat={siap} perintah={PERINTAH_AWAL} zoom={1} onZoom={noop} onGagal={noop} />));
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
    act(() => akar.render(<Kantor muat={siap} perintah={PERINTAH_AWAL} zoom={1} onZoom={noop} onGagal={onGagal} />));
    expect(onGagal).toHaveBeenCalledTimes(1);
    expect(h.adegan).toHaveLength(0);
    act(() => akar.unmount());
  });
});
