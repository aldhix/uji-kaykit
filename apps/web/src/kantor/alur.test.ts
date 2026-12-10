import { describe, expect, it } from 'vitest';
import { KECEPATAN_PETAK, LABEL_STATUS, maju, mulai, pilih, selesaiKlip, type Rute } from './alur';
import { PERABOT_CONTOH } from './contoh';

const rute: Rute = { awal: PERABOT_CONTOH.awal_petak, kursi: PERABOT_CONTOH.kursi_petak };

describe('alur Mage', () => {
  it('mulai: jalan dari awal_petak', () => {
    const a = mulai(rute);
    expect(a.status).toBe('jalan');
    expect(a.posisi).toEqual(rute.awal);
  });

  it('maju mendekati kursi sesuai kecepatan', () => {
    const a = maju(rute, mulai(rute), 1);
    const jarak = Math.hypot(a.posisi.x - rute.awal.x, a.posisi.y - rute.awal.y);
    expect(jarak).toBeCloseTo(KECEPATAN_PETAK, 5);
    expect(a.status).toBe('jalan');
  });

  it('sampai di kursi → duduk di kursi_petak', () => {
    const a = maju(rute, mulai(rute), 100);
    expect(a).toMatchObject({ status: 'duduk', posisi: rute.kursi });
  });

  it('klip duduk selesai → mengetik; mengetik tetap mengetik', () => {
    const duduk = pilih(rute, 'duduk');
    const ketik = selesaiKlip(duduk);
    expect(ketik.status).toBe('mengetik');
    expect(selesaiKlip(ketik).status).toBe('mengetik');
    expect(selesaiKlip(mulai(rute)).status).toBe('jalan');
  });

  it('klik Duduk/Mengetik saat jalan = langsung pindah ke kursi', () => {
    const jalan = maju(rute, mulai(rute), 0.5);
    expect(pilih(rute, 'duduk')).toMatchObject({ status: 'duduk', posisi: rute.kursi });
    expect(pilih(rute, 'mengetik')).toMatchObject({ status: 'mengetik', posisi: rute.kursi });
    expect(jalan.status).toBe('jalan');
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

  it('jalan ke kiri → hadapKiri (cermin); ke kanan → tidak', () => {
    expect(pilih({ awal: { x: 0.9, y: 0.9 }, kursi: rute.kursi }, 'jalan').hadapKiri).toBe(true);
    expect(mulai(rute).hadapKiri).toBe(false);
  });

  it('label status sesuai tabel plan', () => {
    expect(LABEL_STATUS).toEqual({ jalan: 'Berjalan ke meja', duduk: 'Duduk', mengetik: 'Mengetik' });
  });
});
