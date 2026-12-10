import { ARAH, GERAKAN_DUDUK, type Arah, type GerakanDuduk, type Status } from '../types/sprite';
import { LABEL_STATUS } from '../kantor/alur';
import { ZOOM_MAX, ZOOM_MIN, teksZoom } from '../kantor/tampilan';

const NAMA_DI_KURSI: Record<GerakanDuduk, string> = {
  duduk: 'Duduk',
  diam: 'Diam',
  mengetik: 'Mengetik',
  berpikir: 'Berpikir',
  angkat_tangan: 'Angkat tangan',
  selebrasi: 'Selebrasi',
};
const BERJALAN: { perintah: Status; nama: string }[] = [
  { perintah: 'jalan', nama: 'Jalan ke meja' },
  { perintah: 'keliling', nama: 'Jalan keliling' },
];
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

interface KelompokProps {
  judul: string;
  siap: boolean;
  status: Status;
  daftar: { perintah: Status; nama: string }[];
  onGerakan: (g: Status) => void;
}

/** Satu kelompok tombol gerakan; yang aktif = aria-pressed. */
function KelompokGerakan({ judul, siap, status, daftar, onGerakan }: KelompokProps) {
  return (
    <div className="blok-gerakan">
      <p className="judul-kelompok" aria-hidden="true">
        {judul}
      </p>
      <div className="kelompok kelompok-gerakan" role="group" aria-label={judul}>
        {daftar.map(({ perintah, nama }) => (
          <button key={perintah} type="button" className="tombol" aria-pressed={siap && status === perintah} disabled={!siap} onClick={() => onGerakan(perintah)}>
            {nama}
          </button>
        ))}
      </div>
    </div>
  );
}

const DI_KURSI = GERAKAN_DUDUK.map((g) => ({ perintah: g, nama: NAMA_DI_KURSI[g] }));

/** Panel kontrol: status, gerakan (Di kursi, Berjalan), arah, zoom. Semua tombol asli (keyboard jalan), tinggi ≥ 44 px. */
export function PanelTombol({ siap, memuat, status, arah, zoom, onGerakan, onArah, onZoom }: Props) {
  const keliling = status === 'keliling';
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
      <KelompokGerakan judul="Di kursi" siap={siap} status={status} daftar={DI_KURSI} onGerakan={onGerakan} />
      <KelompokGerakan judul="Berjalan" siap={siap} status={status} daftar={BERJALAN} onGerakan={onGerakan} />
      <div className="baris-bawah">
        <div className="kelompok" role="group" aria-label="Arah">
          {ARAH.map((a) => (
            <button key={a} type="button" className="tombol" aria-pressed={arah === a} disabled={keliling && a === 'serong'} onClick={() => onArah(a)}>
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
