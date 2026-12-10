import { ARAH, GERAKAN, type Arah, type Gerakan } from '../types/sprite';
import { LABEL_STATUS } from '../kantor/alur';
import { ZOOM_MAX, ZOOM_MIN, teksZoom } from '../kantor/tampilan';

const NAMA_GERAKAN: Record<Gerakan, string> = { jalan: 'Jalan', duduk: 'Duduk', mengetik: 'Mengetik' };
const NAMA_ARAH: Record<Arah, string> = { depan: 'Depan', serong: 'Serong' };

interface Props {
  /** Sprite sudah siap dipakai; selama belum (memuat/gagal) label disembunyikan dan tombol gerakan nonaktif. */
  siap: boolean;
  memuat: boolean;
  status: Gerakan;
  arah: Arah;
  zoom: number;
  onGerakan: (g: Gerakan) => void;
  onArah: (a: Arah) => void;
  onZoom: (arah: 1 | -1) => void;
}

/** Panel kontrol: status, gerakan, arah, zoom. Semua tombol asli (keyboard jalan), tinggi ≥ 44 px. */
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
      <div className="kelompok kelompok-gerakan" role="group" aria-label="Gerakan">
        {GERAKAN.map((g) => (
          <button key={g} type="button" className="tombol" aria-pressed={siap && status === g} disabled={!siap} onClick={() => onGerakan(g)}>
            {NAMA_GERAKAN[g]}
          </button>
        ))}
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
