import { ARAH, GERAKAN, type Arah, type ArahAtlas, type Atlas, type GambarPerabot, type Gerakan, type GerakanAtlas, type Perabot, type PerabotArah, type Titik } from '../types/sprite';

type Rekaman = Record<string, unknown>;

function rekaman(v: unknown): Rekaman | null {
  return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Rekaman) : null;
}

function positif(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

function pecahan(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;
}

function teks(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0;
}

function titik(v: unknown): Titik | null {
  const r = rekaman(v);
  if (!r || !pecahan(r.x) || !pecahan(r.y)) return null;
  return { x: r.x, y: r.y };
}

function arahAtlas(v: unknown): ArahAtlas | null {
  const r = rekaman(v);
  if (!r || !teks(r.gambar) || !positif(r.frame) || !Number.isInteger(r.frame)) return null;
  const jangkar = titik(r.jangkar);
  return jangkar ? { gambar: r.gambar, frame: r.frame, jangkar } : null;
}

function gerakanAtlas(v: unknown): GerakanAtlas | null {
  const r = rekaman(v);
  const arahMentah = rekaman(r?.arah);
  if (!r || !arahMentah || !positif(r.fps) || typeof r.ulang !== 'boolean') return null;
  const depan = arahAtlas(arahMentah.depan);
  const serong = arahAtlas(arahMentah.serong);
  return depan && serong ? { fps: r.fps, ulang: r.ulang, arah: { depan, serong } } : null;
}

/** Membaca atlas.json sesuai kontrak; field kurang atau angka tidak valid → null. */
export function bacaAtlas(data: unknown): Atlas | null {
  const r = rekaman(data);
  const ukuran = rekaman(r?.ukuran_frame);
  const gerakanMentah = rekaman(r?.gerakan);
  if (!r || !ukuran || !gerakanMentah || !positif(r.px_per_petak) || !positif(ukuran.w) || !positif(ukuran.h)) return null;
  const hasil: Partial<Record<Gerakan, GerakanAtlas>> = {};
  for (const nama of GERAKAN) {
    const g = gerakanAtlas(gerakanMentah[nama]);
    if (!g) return null;
    hasil[nama] = g;
  }
  const { jalan, duduk, mengetik } = hasil;
  if (!jalan || !duduk || !mengetik) return null;
  return { px_per_petak: r.px_per_petak, ukuran_frame: { w: ukuran.w, h: ukuran.h }, gerakan: { jalan, duduk, mengetik } };
}

function gambarPerabot(v: unknown): GambarPerabot | null {
  const r = rekaman(v);
  if (!r || !teks(r.gambar)) return null;
  const jangkar = titik(r.jangkar);
  return jangkar ? { gambar: r.gambar, jangkar } : null;
}

function perabotArah(v: unknown): PerabotArah | null {
  const r = rekaman(v);
  if (!r) return null;
  const hasil: Partial<Record<Arah, GambarPerabot>> = {};
  for (const a of ARAH) {
    const g = gambarPerabot(r[a]);
    if (!g) return null;
    hasil[a] = g;
  }
  return hasil.depan && hasil.serong ? { depan: hasil.depan, serong: hasil.serong } : null;
}

/** Membaca perabot.json sesuai kontrak; tidak valid → null. */
export function bacaPerabot(data: unknown): Perabot | null {
  const r = rekaman(data);
  if (!r) return null;
  const meja = perabotArah(r.meja);
  const kursi = perabotArah(r.kursi);
  const kursiPetak = titik(r.kursi_petak);
  const awalPetak = titik(r.awal_petak);
  return meja && kursi && kursiPetak && awalPetak ? { meja, kursi, kursi_petak: kursiPetak, awal_petak: awalPetak } : null;
}
