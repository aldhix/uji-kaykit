import { useCallback, useState } from 'react';
import { PanelTombol } from './components/PanelTombol';
import { PERINTAH_AWAL, pilih } from './kantor/alur';
import { Kantor } from './kantor/Kantor';
import { useSprite } from './kantor/muat';
import { ubahZoom } from './kantor/tampilan';
import type { Status } from './types/sprite';

export function App() {
  const muat = useSprite();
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
        <Kantor muat={muat} perintah={perintah} zoom={zoom} onZoom={ubah} />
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
