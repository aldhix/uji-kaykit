import { ARAH, GERAKAN, type Arah, type Gerakan, type Status } from '../types/sprite';
import { LABEL_STATUS } from '../kantor/alur';
import { ZOOM_MAX, ZOOM_MIN, teksZoom } from '../kantor/tampilan';

const NAMA_GERAKAN: Record<Gerakan, string> = {
  diam: 'Diam',
  mengetik: 'Mengetik',
  berpikir: 'Berpikir',
  angkat_tangan: 'Angkat tangan',
  selebrasi: 'Selebrasi',
};
const NAMA_ARAH: Record<Arah, string> = { depan: 'Depan', serong: 'Serong' };

interface Props {
  /** Sprite sudah siap dipakai; selama belum (memuat/gagal) label disembunyikan dan tombol gerakan nonaktif. */
  siap: boolean;
  memuat: boolean;
  status: Status;
  arah: Arah;
  zoom: number;
  onGerakan: (g: Status) => void;
  onArah: (a: Arah) => void;
  onZoom: (arah: 1 | -1) => void;
}

/** Panel kontrol: status, gerakan (Di kursi), arah, zoom. Semua tombol asli (keyboard jalan), tinggi ≥ 44 px. */
export function PanelTombol({ siap, memuat, status, arah, zoom, onGerakan, onArah, onZoom }: Props) {
  return (
    <section className="panel-tombol" aria-label="Kontrol Mage">
      {siap && (
        <p className="status-mage" role="status">
          {LABEL_STATUS[status]}
        </p>
      )}
      {memuat && (
        <p className="status-mage" role="status">
          Memuat sprite…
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
        <div className="kelompok" role="group" aria-label="Arah">
          {ARAH.map((a) => (
            <button key={a} type="button" className="tombol" aria-pressed={arah === a} onClick={() => onArah(a)}>
              {NAMA_ARAH[a]}
            </button>
          ))}
        </div>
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
      </div>
    </section>
  );
}
