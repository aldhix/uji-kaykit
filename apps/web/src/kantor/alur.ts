import type { Status } from '../types/sprite';

/** Mage selalu mulai sudah duduk, diam. */
export const STATUS_AWAL: Status = 'diam';

/** Perintah gerakan dari panel. `nomor` naik tiap klik, agar klik gerakan yang sama mengulang dari awal. */
export interface Perintah {
  gerakan: Status;
  nomor: number;
}

export const PERINTAH_AWAL: Perintah = { gerakan: STATUS_AWAL, nomor: 0 };

/** Klik terakhir menang: perintah baru menggantikan yang lama. */
export function pilih(lama: Perintah, gerakan: Status): Perintah {
  return { gerakan, nomor: lama.nomor + 1 };
}

export const LABEL_STATUS: Record<Status, string> = {
  diam: 'Duduk diam',
  mengetik: 'Mengetik',
  berpikir: 'Berpikir',
  angkat_tangan: 'Angkat tangan',
  selebrasi: 'Selebrasi',
};
