import { useCallback, useState } from 'react';
import { PanelTombol } from './components/PanelTombol';
import { PERINTAH_AWAL, pilih } from './kantor/alur';
import { Kantor } from './kantor/Kantor';
import { useModel } from './kantor/model';
import { ubahZoom } from './kantor/tampilan';
import { KAMERA_AWAL, type SisiKamera, type Status, type StatusMuat } from './types/model';

export function App() {
  const model = useModel();
  const [gagalGL, setGagalGL] = useState(false);
  const muat: StatusMuat = gagalGL ? { tahap: 'gagal' } : model;
  const gagalBuatAdegan = useCallback(() => setGagalGL(true), []);
  const [perintah, setPerintah] = useState(PERINTAH_AWAL);
  const [zoom, setZoom] = useState(1);
  const [kamera, setKamera] = useState<SisiKamera>(KAMERA_AWAL);

  const ubah = useCallback((a: 1 | -1) => setZoom((z) => ubahZoom(z, a)), []);
  const gantiKamera = useCallback(() => setKamera((k) => (k === 'depan' ? 'belakang' : 'depan')), []);
  const pilihGerakan = useCallback((gerakan: Status) => setPerintah((p) => pilih(p, gerakan)), []);

  return (
    <div className="halaman">
      <header className="bar-atas">
        <h1>Uji KayKit</h1>
      </header>
      <main className="area-kanvas">
        <Kantor muat={muat} perintah={perintah} zoom={zoom} kamera={kamera} onZoom={ubah} onGagal={gagalBuatAdegan} />
      </main>
      <PanelTombol
        siap={muat.tahap === 'siap'}
        memuat={muat.tahap === 'memuat'}
        status={perintah.gerakan}
        zoom={zoom}
        kamera={kamera}
        onKamera={gantiKamera}
        onGerakan={pilihGerakan}
        onZoom={ubah}
      />
    </div>
  );
}
