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

describe('bacaAtlas', () => {
  it('data valid → objek atlas (7 gerakan, jalan 4 arah, gerakan duduk 2 arah)', () => {
    const a = bacaAtlas(salin(ATLAS_CONTOH));
    expect(a).toEqual(ATLAS_CONTOH);
    expect(Object.keys(a?.gerakan ?? {}).sort()).toEqual(['angkat_tangan', 'berpikir', 'diam', 'duduk', 'jalan', 'mengetik', 'selebrasi']);
    expect(Object.keys(a?.gerakan.jalan.arah ?? {}).sort()).toEqual(['belakang', 'depan', 'samping', 'serong']);
  });
  it('bukan objek / null → null', () => {
    expect(bacaAtlas(null)).toBeNull();
    expect(bacaAtlas('x')).toBeNull();
    expect(bacaAtlas([])).toBeNull();
  });
  it('field kurang → null', () => {
    for (const j of ['gerakan.duduk', 'gerakan.selebrasi', 'gerakan.diam', 'gerakan.berpikir', 'gerakan.angkat_tangan', 'gerakan.jalan.arah.serong', 'gerakan.jalan.arah.belakang', 'gerakan.jalan.arah.samping', 'gerakan.berpikir.arah.serong', 'gerakan.duduk.ukuran_frame', 'gerakan.jalan.arah.depan.gambar', 'px_per_petak']) {
      expect(bacaAtlas(ubah(ATLAS_CONTOH, j)), j).toBeNull();
    }
  });
  it('angka tidak valid → null', () => {
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.jalan.fps', 0))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.mengetik.arah.depan.frame', '8'))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.duduk.arah.serong.jangkar.y', 1.5))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'px_per_petak', -1))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.duduk.ukuran_frame.w', 0))).toBeNull();
    expect(bacaAtlas(ubah(ATLAS_CONTOH, 'gerakan.jalan.arah.depan.frame', 2.5))).toBeNull();
  });
  it('kunci gerakan atau arah di luar daftar diabaikan, kunci wajib tetap harus ada', () => {
    const a = ubah(ATLAS_CONTOH, 'gerakan.lari', ATLAS_CONTOH.gerakan.jalan);
    expect(Object.keys(bacaAtlas(a)?.gerakan ?? {}).sort()).toEqual(['angkat_tangan', 'berpikir', 'diam', 'duduk', 'jalan', 'mengetik', 'selebrasi']);
  });
});

describe('bacaPerabot', () => {
  it('data valid → objek perabot', () => {
    expect(bacaPerabot(salin(PERABOT_CONTOH))).toEqual(PERABOT_CONTOH);
  });
  it('titik_duduk boleh negatif (petak relatif meja)', () => {
    expect(bacaPerabot(PERABOT_CONTOH)?.titik_duduk.depan).toEqual({ x: 0, y: -0.503 });
  });
  it('field kurang → null', () => {
    for (const j of ['titik_duduk', 'titik_duduk.serong', 'meja.serong', 'kursi.depan.gambar']) {
      expect(bacaPerabot(ubah(PERABOT_CONTOH, j)), j).toBeNull();
    }
    expect(bacaPerabot(null)).toBeNull();
  });
  it('angka tidak valid → null', () => {
    expect(bacaPerabot(ubah(PERABOT_CONTOH, 'titik_duduk.depan.x', 'a'))).toBeNull();
    expect(bacaPerabot(ubah(PERABOT_CONTOH, 'kursi.depan.jangkar.y', Number.NaN))).toBeNull();
  });
});
