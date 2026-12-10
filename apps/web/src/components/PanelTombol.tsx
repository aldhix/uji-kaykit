import { GERAKAN, LABEL_KAMERA, PETUNJUK_KAMERA, type Gerakan, type SisiKamera, type Status } from '../types/model';
import { LABEL_STATUS } from '../kantor/alur';
import { ZOOM_MAX, ZOOM_MIN, teksZoom } from '../kantor/tampilan';

const NAMA_GERAKAN: Record<Gerakan, string> = {
  diam: 'Diam',
  mengetik: 'Mengetik',
  berpikir: 'Berpikir',
};

interface Props {
  /** Model sudah siap dipakai; selama belum (memuat/gagal) label disembunyikan dan tombol gerakan nonaktif. */
  siap: boolean;
  memuat: boolean;
  status: Status;
  zoom: number;
  kamera: SisiKamera;
  onGerakan: (g: Status) => void;
  onZoom: (arah: 1 | -1) => void;
  onKamera: () => void;
}

/** Panel kontrol: status, gerakan (Di kursi), zoom, kamera. Semua tombol asli (bisa dipakai lewat keyboard). */
export function PanelTombol({ siap, memuat, status, zoom, kamera, onGerakan, onZoom, onKamera }: Props) {
  return (
    <section className="panel-tombol" aria-label="Kontrol karakter">
      {siap && (
        <p className="status-karakter" role="status">
          {LABEL_STATUS[status]}
        </p>
      )}
      {memuat && (
        <p className="status-karakter" role="status">
          Memuat model…
        </p>
      )}
      <div className="blok-gerakan">
        <p className="judul-kelompok" aria-hidden="true">
          Di kursi
        </p>
        <div className="kelompok kelompok-gerakan" role="group" aria-label="Di kursi">
          {GERAKAN.map((g) => (
            <button key={g} type="button" className="tombol" aria-pressed={siap && status === g} disabled={!siap} onClick={() => onGerakan(g)}>
              {NAMA_GERAKAN[g]}
            </button>
          ))}
        </div>
      </div>
      <div className="baris-bawah">
        <div className="kelompok kelompok-zoom" role="group" aria-label="Zoom">
          <button type="button" className="tombol tombol-ikon" aria-label="Perkecil" disabled={zoom <= ZOOM_MIN} onClick={() => onZoom(-1)}>
            −
          </button>
          <span className="nilai-zoom" data-testid="nilai-zoom">
            {teksZoom(zoom)}
          </span>
          <button type="button" className="tombol tombol-ikon" aria-label="Perbesar" disabled={zoom >= ZOOM_MAX} onClick={() => onZoom(1)}>
            +
          </button>
        </div>
        <button type="button" className="tombol" title={PETUNJUK_KAMERA[kamera]} disabled={!siap} onClick={onKamera}>
          {LABEL_KAMERA[kamera]}
        </button>
      </div>
    </section>
  );
}
