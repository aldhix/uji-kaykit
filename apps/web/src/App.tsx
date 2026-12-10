import { useCallback, useState } from 'react';
import { PanelTombol } from './components/PanelTombol';
import { PERINTAH_AWAL, pilih } from './kantor/alur';
import { Kantor } from './kantor/Kantor';
import { useSprite } from './kantor/muat';
import { ubahZoom } from './kantor/tampilan';
import type { Arah, Status } from './types/sprite';

export function App() {
  const muat = useSprite();
  const [perintah, setPerintah] = useState(PERINTAH_AWAL);
  const [arah, setArah] = useState<Arah>('depan');
  const [zoom, setZoom] = useState(1);

  const pilihGerakan = useCallback((gerakan: Status) => setPerintah((p) => pilih(p, gerakan)), []);

  return (
    <div className="halaman">
      <header className="bar-atas">
        <h1>Uji KayKit</h1>
      </header>
      <main className="area-kanvas">
        <Kantor muat={muat} perintah={perintah} arah={arah} zoom={zoom} />
      </main>
      <PanelTombol
        siap={muat.tahap === 'siap'}
        memuat={muat.tahap === 'memuat'}
        status={perintah.gerakan}
        arah={arah}
        zoom={zoom}
        onGerakan={pilihGerakan}
        onArah={setArah}
        onZoom={(a) => setZoom((z) => ubahZoom(z, a))}
      />
    </div>
  );
}
