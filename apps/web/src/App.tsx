import { useCallback, useState } from 'react';
import { PanelTombol } from './components/PanelTombol';
import type { Perintah } from './kantor/Dunia';
import { Kantor } from './kantor/Kantor';
import { useSprite } from './kantor/muat';
import { ubahZoom } from './kantor/tampilan';
import type { Arah, Status } from './types/sprite';

export function App() {
  const muat = useSprite();
  const [perintah, setPerintah] = useState<Perintah>({ gerakan: 'jalan', nomor: 0 });
  const [status, setStatus] = useState<Status>('jalan');
  const [arah, setArah] = useState<Arah>('depan');
  const [zoom, setZoom] = useState(1);

  const pilihGerakan = useCallback((gerakan: Status) => {
    // Jalan keliling selalu tampil Depan (Serong nonaktif selama keliling).
    if (gerakan === 'keliling') setArah('depan');
    setPerintah((p) => ({ gerakan, nomor: p.nomor + 1 }));
  }, []);

  return (
    <div className="halaman">
      <header className="bar-atas">
        <h1>Uji KayKit</h1>
      </header>
      <main className="area-kanvas">
        <Kantor muat={muat} perintah={perintah} arah={arah} zoom={zoom} onStatus={setStatus} />
      </main>
      <PanelTombol
        siap={muat.tahap === 'siap'}
        memuat={muat.tahap === 'memuat'}
        status={status}
        arah={arah}
        zoom={zoom}
        onGerakan={pilihGerakan}
        onArah={setArah}
        onZoom={(a) => setZoom((z) => ubahZoom(z, a))}
      />
    </div>
  );
}
