import { useCallback, useState } from 'react';
import { PanelTombol } from './components/PanelTombol';
import { PERINTAH_AWAL, pilih } from './kantor/alur';
import { Kantor } from './kantor/Kantor';
import { useModel } from './kantor/model';
import { ubahZoom } from './kantor/tampilan';
import type { Status, StatusMuat } from './types/model';

export function App() {
  const model = useModel();
  const [gagalGL, setGagalGL] = useState(false);
  const muat: StatusMuat = gagalGL ? { tahap: 'gagal' } : model;
  const gagalBuatAdegan = useCallback(() => setGagalGL(true), []);
  const [perintah, setPerintah] = useState(PERINTAH_AWAL);
  const [zoom, setZoom] = useState(1);

  const ubah = useCallback((a: 1 | -1) => setZoom((z) => ubahZoom(z, a)), []);
  const pilihGerakan = useCallback((gerakan: Status) => setPerintah((p) => pilih(p, gerakan)), []);

  return (
    <div className="halaman">
      <header className="bar-atas">
        <h1>Uji KayKit</h1>
      </header>
      <main className="area-kanvas">
        <Kantor muat={muat} perintah={perintah} zoom={zoom} onZoom={ubah} onGagal={gagalBuatAdegan} />
      </main>
      <PanelTombol
        siap={muat.tahap === 'siap'}
        memuat={muat.tahap === 'memuat'}
        status={perintah.gerakan}
        zoom={zoom}
        onGerakan={pilihGerakan}
        onZoom={ubah}
      />
    </div>
  );
}
