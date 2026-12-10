import { describe, expect, it } from 'vitest';
import { KECEPATAN_PETAK, LABEL_STATUS, arahJalan, arahRuas, maju, mulai, pilih, selesaiKlip, titikKeliling, urutanZ } from './alur';
import type { Status } from '../types/sprite';
import { PERABOT_CONTOH } from './contoh';
import { buatRute } from './tata';

const rute = buatRute(PERABOT_CONTOH, 'depan');

describe('rute', () => {
  it('kursi = meja + titik_duduk menurut arah; awal di kiri titik duduk', () => {
    const r = buatRute(PERABOT_CONTOH, 'serong');
    expect(r.kursi).toEqual({ x: r.meja.x - 0.3233, y: r.meja.y - 0.3853 });
    expect(r.awal.x).toBeLessThan(r.kursi.x);
  });
});

describe('alur Mage', () => {
  it('mulai: jalan dari titik awal, sprite serong tanpa cermin (bergerak ke kanan)', () => {
    const a = mulai(rute);
    expect(a).toMatchObject({ status: 'jalan', posisi: rute.awal, arahJalan: 'serong', hadapKiri: false });
  });

  it('maju mendekati titik duduk sesuai kecepatan', () => {
    const a = maju(rute, mulai(rute), 1);
    const jarak = Math.hypot(a.posisi.x - rute.awal.x, a.posisi.y - rute.awal.y);
    expect(jarak).toBeCloseTo(KECEPATAN_PETAK, 5);
    expect(a.status).toBe('jalan');
  });

  it('sampai di titik duduk → duduk, posisi = meja', () => {
    expect(maju(rute, mulai(rute), 100)).toMatchObject({ status: 'duduk', posisi: rute.meja });
  });

  it('klip duduk selesai → mengetik; mengetik tetap; jalan tidak berubah', () => {
    const ketik = selesaiKlip(pilih(rute, 'duduk'));
    expect(ketik.status).toBe('mengetik');
    expect(selesaiKlip(ketik).status).toBe('mengetik');
    expect(selesaiKlip(mulai(rute)).status).toBe('jalan');
  });

  it('klik Duduk/Mengetik saat jalan = langsung di meja', () => {
    expect(pilih(rute, 'duduk')).toMatchObject({ status: 'duduk', posisi: rute.meja });
    expect(pilih(rute, 'mengetik')).toMatchObject({ status: 'mengetik', posisi: rute.meja });
  });

  it('klik beruntun: gerakan terakhir yang dipakai', () => {
    const urut = (['duduk', 'mengetik', 'jalan', 'duduk'] as const).map((g) => pilih(rute, g));
    expect(urut[urut.length - 1]?.status).toBe('duduk');
    expect(pilih(rute, 'jalan').posisi).toEqual(rute.awal);
  });

  it('maju saat tidak jalan tidak mengubah apa pun', () => {
    const d = pilih(rute, 'duduk');
    expect(maju(rute, d, 5)).toBe(d);
  });

  it('jalan ke kiri → dicerminkan; bergerak turun → sprite depan', () => {
    const kiri = { ...rute, awal: { x: rute.kursi.x + 2, y: rute.kursi.y } };
    expect(pilih(kiri, 'jalan')).toMatchObject({ arahJalan: 'serong', hadapKiri: true });
    expect(arahJalan(0, 1)).toBe('depan');
    expect(arahJalan(1, 0.2)).toBe('serong');
    expect(arahJalan(0, -1)).toBe('serong');
  });

  it('kedalaman: duduk = kursi < meja < Mage; jalan di belakang meja ikut y', () => {
    const z = urutanZ(pilih(rute, 'duduk'), rute);
    expect(z.kursi).toBeLessThan(z.meja);
    expect(z.meja).toBeLessThan(z.mage);
    const jalan = urutanZ(mulai(rute), rute);
    expect(jalan.mage).toBeLessThan(jalan.meja);
    const depanMeja = urutanZ({ ...mulai(rute), posisi: { x: 3, y: rute.meja.y + 1 } }, rute);
    expect(depanMeja.mage).toBeGreaterThan(depanMeja.meja);
  });

  it('Mage berjalan di titik duduk tidak tertutup kursi (kursi di belakang titik duduk)', () => {
    const z = urutanZ({ ...mulai(rute), posisi: rute.kursi }, rute);
    expect(z.mage).toBeGreaterThan(z.kursi);
    expect(z.kursi).toBeLessThan(z.meja);
  });

  it('label status sesuai tabel plan', () => {
    expect(LABEL_STATUS).toEqual({
      jalan: 'Berjalan ke meja',
      keliling: 'Jalan keliling',
      duduk: 'Duduk',
      diam: 'Duduk diam',
      mengetik: 'Mengetik',
      berpikir: 'Berpikir',
      angkat_tangan: 'Angkat tangan',
      selebrasi: 'Selebrasi',
    });
  });

  it('gerakan baru di kursi: langsung di meja, tidak berubah sendiri', () => {
    for (const g of ['diam', 'berpikir', 'angkat_tangan', 'selebrasi'] as const) {
      const a = pilih(rute, g);
      expect(a).toMatchObject({ status: g, posisi: rute.meja });
      expect(selesaiKlip(a)).toBe(a);
    }
  });
});

describe('keliling', () => {
  const k = rute.kursi;
  /** Jalankan keliling dengan langkah waktu kecil; catat setiap ruas (arah, cermin) dan posisi akhir. */
  function jalankan(langkah: number) {
    let a = pilih(rute, 'keliling');
    const ruas = [{ arah: a.arahJalan, kiri: a.hadapKiri }];
    for (let i = 0; i < 100_000 && a.status === 'keliling'; i++) {
      a = maju(rute, a, langkah);
      const akhir = ruas[ruas.length - 1];
      if (a.status === 'keliling' && (akhir?.arah !== a.arahJalan || akhir.kiri !== a.hadapKiri)) ruas.push({ arah: a.arahJalan, kiri: a.hadapKiri });
    }
    return { a, ruas };
  }

  it('titik rute relatif titik kursi: kanan 2,5 → turun 2,5 → kiri 5 → naik 2,5 → kembali', () => {
    expect(titikKeliling(k)).toEqual([
      k,
      { x: k.x + 2.5, y: k.y },
      { x: k.x + 2.5, y: k.y + 2.5 },
      { x: k.x - 2.5, y: k.y + 2.5 },
      { x: k.x - 2.5, y: k.y },
      k,
    ]);
  });

  it('mulai di titik kursi, status keliling, menghadap kanan (samping, tanpa cermin)', () => {
    expect(pilih(rute, 'keliling')).toMatchObject({ status: 'keliling', posisi: k, arahJalan: 'samping', hadapKiri: false });
  });

  it('arah per ruas: kanan=samping, turun=depan, kiri=samping cermin, naik=belakang; selesai → duduk di meja', () => {
    const { a, ruas } = jalankan(0.05);
    expect(ruas).toEqual([
      { arah: 'samping', kiri: false },
      { arah: 'depan', kiri: false },
      { arah: 'samping', kiri: true },
      { arah: 'belakang', kiri: false },
      { arah: 'samping', kiri: false },
    ]);
    expect(a).toMatchObject({ status: 'duduk', posisi: rute.meja, hadapKiri: false });
  });

  it('arahRuas: empat arah gerak → sprite', () => {
    expect(arahRuas(2.5, 0)).toEqual({ arah: 'samping', kiri: false });
    expect(arahRuas(-2.5, 0)).toEqual({ arah: 'samping', kiri: true });
    expect(arahRuas(0, 2.5)).toEqual({ arah: 'depan', kiri: false });
    expect(arahRuas(0, -2.5)).toEqual({ arah: 'belakang', kiri: false });
  });

  it('langkah waktu besar tetap melewati titik belok dan berakhir duduk', () => {
    expect(jalankan(100).a.status).toBe('duduk');
    const satuLangkah = maju(rute, pilih(rute, 'keliling'), 4);
    expect(satuLangkah.status).toBe('keliling');
    expect(satuLangkah.posisi.x).toBeCloseTo(k.x + 2.5, 5);
    expect(satuLangkah.posisi.y).toBeCloseTo(k.y + 0.7, 5);
  });

  it('klik terakhir menang: saat keliling, tombol Di kursi → langsung di meja dengan gerakan itu', () => {
    const tengah = maju(rute, pilih(rute, 'keliling'), 5);
    expect(tengah.status).toBe('keliling');
    for (const g of ['duduk', 'diam', 'mengetik', 'berpikir', 'angkat_tangan', 'selebrasi'] as Status[]) {
      expect(pilih(rute, g)).toMatchObject({ status: g, posisi: rute.meja, ruas: 0 });
    }
    expect(pilih(rute, 'keliling').posisi).toEqual(k);
  });

  it('kedalaman: Mage keliling diurutkan menurut y seperti jalan', () => {
    const z = urutanZ(pilih(rute, 'keliling'), rute);
    expect(z.mage).toBeLessThan(z.meja);
  });
});
