import { ARAH, ARAH_JALAN, GERAKAN_DUDUK, type Arah, type ArahAtlas, type Atlas, type GambarPerabot, type GerakanAtlas, type Perabot, type PerabotArah, type Titik, type UkuranFrame } from '../types/sprite';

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

function petak(v: unknown): Titik | null {
  const r = rekaman(v);
  if (!r || typeof r.x !== 'number' || typeof r.y !== 'number' || !Number.isFinite(r.x) || !Number.isFinite(r.y)) return null;
  return { x: r.x, y: r.y };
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

/** Gerakan dengan semua arah di `daftarArah` wajib ada; kurang satu → null. */
function gerakanAtlas<A extends string>(v: unknown, daftarArah: readonly A[]): GerakanAtlas<A> | null {
  const r = rekaman(v);
  const arahMentah = rekaman(r?.arah);
  const ukuran = ukuranFrame(r?.ukuran_frame);
  if (!r || !arahMentah || !ukuran || !positif(r.fps) || typeof r.ulang !== 'boolean') return null;
  const arah = {} as Record<A, ArahAtlas>;
  for (const a of daftarArah) {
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
  const jalan = gerakanAtlas(gerakanMentah.jalan, ARAH_JALAN);
  if (!jalan) return null;
  const duduk = {} as Record<(typeof GERAKAN_DUDUK)[number], GerakanAtlas<Arah>>;
  for (const nama of GERAKAN_DUDUK) {
    const g = gerakanAtlas(gerakanMentah[nama], ARAH);
    if (!g) return null;
    duduk[nama] = g;
  }
  return { px_per_petak: r.px_per_petak, gerakan: { jalan, ...duduk } };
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
  const td = rekaman(r.titik_duduk);
  const depan = petak(td?.depan);
  const serong = petak(td?.serong);
  return meja && kursi && depan && serong ? { meja, kursi, titik_duduk: { depan, serong } } : null;
}
