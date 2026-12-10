import { ARAH, GERAKAN, type Arah, type ArahAtlas, type Atlas, type GambarPerabot, type Gerakan, type GerakanAtlas, type Perabot, type PerabotArah, type Titik, type UkuranFrame } from '../types/sprite';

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

function ukuranFrame(v: unknown): UkuranFrame | null {
  const r = rekaman(v);
  return r && positif(r.w) && positif(r.h) ? { w: r.w, h: r.h } : null;
}

function arahAtlas(v: unknown): ArahAtlas | null {
  const r = rekaman(v);
  if (!r || !teks(r.gambar) || !positif(r.frame) || !Number.isInteger(r.frame)) return null;
  const jangkar = titik(r.jangkar);
  return jangkar ? { gambar: r.gambar, frame: r.frame, jangkar } : null;
}

/** Gerakan dengan arah depan dan serong wajib ada; kurang satu → null. */
function gerakanAtlas(v: unknown): GerakanAtlas | null {
  const r = rekaman(v);
  const arahMentah = rekaman(r?.arah);
  const ukuran = ukuranFrame(r?.ukuran_frame);
  if (!r || !arahMentah || !ukuran || !positif(r.fps) || typeof r.ulang !== 'boolean') return null;
  const arah = {} as Record<Arah, ArahAtlas>;
  for (const a of ARAH) {
    const info = arahAtlas(arahMentah[a]);
    if (!info) return null;
    arah[a] = info;
  }
  return { fps: r.fps, ulang: r.ulang, ukuran_frame: ukuran, arah };
}

/** Membaca atlas.json sesuai kontrak; gerakan/arah wajib kurang atau angka tidak valid → null. */
export function bacaAtlas(data: unknown): Atlas | null {
  const r = rekaman(data);
  const gerakanMentah = rekaman(r?.gerakan);
  if (!r || !gerakanMentah || !positif(r.px_per_petak)) return null;
  const gerakan = {} as Record<Gerakan, GerakanAtlas>;
  for (const nama of GERAKAN) {
    const g = gerakanAtlas(gerakanMentah[nama]);
    if (!g) return null;
    gerakan[nama] = g;
  }
  return { px_per_petak: r.px_per_petak, gerakan };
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
  return meja && kursi ? { meja, kursi } : null;
}
