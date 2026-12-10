// Kontrak data model 3D (file statis public/model/kantor.glb). Satu sumber untuk kode dan test.
import type { AnimationClip, Group } from 'three';

/** Gerakan Mage di kursi; urutan = urutan tombol. Nama = nama klip di glb. Semua berulang. */
export const GERAKAN = ['diam', 'mengetik', 'berpikir'] as const;
export type Gerakan = (typeof GERAKAN)[number];

/** Status Mage = gerakan yang sedang dimainkan. */
export type Status = Gerakan;

/** Objek wajib di adegan glb (nama persis). */
export const OBJEK_WAJIB = ['desk', 'monitor', 'keyboard', 'chair_desk_B', 'Mage_Body'] as const;

export const URL_MODEL = '/model/kantor.glb';

export const PESAN_GAGAL = 'Model kantor gagal dimuat. Muat ulang halaman.';

/** Bagian glb yang dipakai web. */
export interface ModelSiap {
  scene: Group;
  animations: AnimationClip[];
}

export type StatusMuat = { tahap: 'memuat' } | { tahap: 'siap'; model: ModelSiap } | { tahap: 'gagal' };
