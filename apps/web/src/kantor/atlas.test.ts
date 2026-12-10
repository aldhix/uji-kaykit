import { describe, expect, it } from 'vitest';
import { bacaAtlas, bacaPerabot } from './atlas';
import { ATLAS_CONTOH, PERABOT_CONTOH } from './contoh';

function salin(v: unknown): unknown {
  return JSON.parse(JSON.stringify(v)) as unknown;
}

function induk(obj: unknown, jalur: string[]): Record<string, unknown> {
  let kini = obj as Record<string, unknown>;
  for (const k of jalur.slice(0, -1)) kini = kini[k] as Record<string, unknown>;
  return kini;
}

/** Salinan data contoh dengan satu nilai diubah (jalur "a.b.c"); nilai undefined = hapus kuncinya. */
function ubah(asli: unknown, jalur: string, nilai?: unknown): unknown {
  const s = salin(asli);
  const bagian = jalur.split('.');
  const k = bagian[bagian.length - 1] ?? '';
  const wadah = induk(s, bagian);
  if (nilai === undefined) delete wadah[k];
  else wadah[k] = nilai;
  return s;
}

const LIMA = ['angkat_tangan', 'berpikir', 'diam', 'mengetik', 'selebrasi'];

describe('bacaAtlas', () => {
  it('data valid → objek atlas (5 gerakan, masing-masing 2 arah)', () => {
    const a = bacaAtlas(salin(ATLAS_CONTOH));
    expect(a).toEqual(ATLAS_CONTOH);
    expect(Object.keys(a?.gerakan ?? {}).sort()).toEqual(LIMA);
    expect(Object.keys(a?.gerakan.diam.arah ?? {}).sort()).toEqual(['depan', 'serong']);
  });
  it('bukan objek / null → null', () => {
    expect(bacaAtlas(null)).toBeNull();
    expect(bacaAtlas('x')).toBeNull();
    expect(bacaAtlas([])).toBeNull();
  });
  it('salah satu dari 5 gerakan hilang → null', () => {
    for (const g of LIMA) expect(bacaAtlas(ubah(ATLAS_CONTOH, `gerakan.${g}`)), g).toBeNull();
  });
  it('arah depan/serong hilang atau field kurang → null', () => {
    for (const j of ['gerakan.diam.arah.depan', 'gerakan.berpikir.arah.serong', 'gerakan.mengetik.ukuran_frame', 'gerakan.diam.arah.depan.gambar', 'px_per_petak']) {
      expect(bacaAtlas(ubah(ATLAS_CONTOH, j)), j).toBeNull();
    }
  });
  it('angka tidak valid → null', () => {
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.diam.fps', 0))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.mengetik.arah.depan.frame', '8'))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.diam.arah.serong.jangkar.y', 1.5))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'px_per_petak', -1))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.diam.ukuran_frame.w', 0))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.diam.arah.depan.frame', 2.5))).toBeNull();
  });
  it('kunci gerakan di luar daftar diabaikan (jalan/duduk lama tidak dipakai)', () => {
    const a = ubah(ATLAS_CONTOH, 'gerakan.jalan', ATLAS_CONTOH.gerakan.diam);
    expect(Object.keys(bacaAtlas(a)?.gerakan ?? {}).sort()).toEqual(LIMA);
  });
});

describe('bacaPerabot', () => {
  it('data valid → objek perabot (meja dan kursi)', () => {
    expect(bacaPerabot(salin(PERABOT_CONTOH))).toEqual(PERABOT_CONTOH);
  });
  it('field kurang → null', () => {
    for (const j of ['meja', 'kursi', 'meja.serong', 'kursi.depan.gambar']) {
      expect(bacaPerabot(ubah(PERABOT_CONTOH, j)), j).toBeNull();
    }
    expect(bacaPerabot(null)).toBeNull();
  });
  it('angka tidak valid → null', () => {
    expect(bacaPerabot(ubah(PERABOT_CONTOH, 'kursi.depan.jangkar.y', Number.NaN))).toBeNull();
  });
});
