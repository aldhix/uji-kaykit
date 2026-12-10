// Kontrak data model 3D (file statis public/model/kantor.glb). Satu sumber untuk kode dan test.
import type { AnimationClip, Group } from 'three';

/** Gerakan karakter di kursi; urutan = urutan tombol. Nama = nama klip di glb. Semua berulang. */
export const GERAKAN = ['diam', 'mengetik', 'berpikir'] as const;
export type Gerakan = (typeof GERAKAN)[number];

/** Status karakter = gerakan yang sedang dimainkan. */
export type Status = Gerakan;

/** Objek wajib di adegan glb (nama persis); sama dengan OBJEK_WAJIB di apps/anim/scripts/glb.py. */
export const OBJEK_WAJIB = ['desk_large', 'monitor_kiri', 'monitor_kanan', 'keyboard', 'chair_desk_B', 'Karakter_Body'] as const;

export const URL_MODEL = '/model/kantor.glb';

export const PESAN_GAGAL = 'Model kantor gagal dimuat. Muat ulang halaman.';

/** Bagian glb yang dipakai web. */
export interface ModelSiap {
  scene: Group;
  animations: AnimationClip[];
}

export type StatusMuat = { tahap: 'memuat' } | { tahap: 'siap'; model: ModelSiap } | { tahap: 'gagal' };

/** Sisi kamera: depan = wajah karakter terlihat; belakang = kamera F04. */
export type SisiKamera = 'depan' | 'belakang';
export const KAMERA_AWAL: SisiKamera = 'belakang'; // owner 2026-12-11 (F10): sama dengan referensi meja
export const LABEL_KAMERA: Record<SisiKamera, string> = { depan: 'Kamera: Depan', belakang: 'Kamera: Belakang' };
/** Petunjuk (title) tombol kamera: tujuan klik berikutnya. */
export const PETUNJUK_KAMERA: Record<SisiKamera, string> = { depan: 'Klik untuk ganti ke belakang', belakang: 'Klik untuk ganti ke depan' };
