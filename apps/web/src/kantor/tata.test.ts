import { describe, expect, it } from 'vitest';
import { urutanZ } from './tata';

describe('urutanZ', () => {
  it('meja < kursi < Mage', () => {
    const z = urutanZ();
    expect(z.meja).toBeLessThan(z.kursi);
    expect(z.kursi).toBeLessThan(z.mage);
  });
});
