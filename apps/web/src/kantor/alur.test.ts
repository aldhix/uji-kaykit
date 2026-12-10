import { describe, expect, it } from 'vitest';
import { KECEPATAN_PETAK, LABEL_STATUS, arahJalan, maju, mulai, pilih, selesaiKlip, urutanZ } from './alur';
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
    expect(LABEL_STATUS).toEqual({ jalan: 'Berjalan ke meja', duduk: 'Duduk', mengetik: 'Mengetik' });
  });
});
