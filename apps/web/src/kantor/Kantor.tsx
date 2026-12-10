import { useEffect, useRef } from 'react';
import { PESAN_GAGAL, type ModelSiap, type SisiKamera, type StatusMuat } from '../types/model';
import type { Perintah } from './alur';
import { Adegan3D } from './adegan3d';
import { pasangRodaZoom } from './roda';

interface Props {
  muat: StatusMuat;
  perintah: Perintah;
  zoom: number;
  kamera: SisiKamera;
  /** Langkah zoom dari roda mouse (+1 perbesar, −1 perkecil). */
  onZoom: (arah: 1 | -1) => void;
  /** Adegan 3D gagal dibuat (mis. WebGL tidak tersedia). */
  onGagal: () => void;
}

/** Kanvas 3D kantor (three.js). Adegan dibuat saat model siap; semua listener, loop, dan renderer dilepas saat halaman ditinggal. */
export function Kantor({ muat, perintah, zoom, kamera, onZoom, onGagal }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const adegan = useRef<Adegan3D | null>(null);
  const model: ModelSiap | null = muat.tahap === 'siap' ? muat.model : null;
  // Nilai terbaru dibaca saat adegan dibuat, tanpa membuat ulang adegan tiap perintah/zoom.
  const terbaru = useRef({ perintah, zoom, kamera });
  terbaru.current = { perintah, zoom, kamera };

  useEffect(() => {
    const el = wadah.current;
    if (!el || !model) return;
    let a: Adegan3D;
    try {
      a = new Adegan3D(el, model);
    } catch {
      onGagal();
      return;
    }
    adegan.current = a;
    a.aturKamera(terbaru.current.kamera);
    a.aturZoom(terbaru.current.zoom);
    a.mainkan(terbaru.current.perintah.gerakan);
    const amati = new ResizeObserver(() => a.ukuranUlang());
    amati.observe(el);
    return () => {
      amati.disconnect();
      a.lepas();
      adegan.current = null;
    };
  }, [model, onGagal]);

  useEffect(() => {
    adegan.current?.mainkan(perintah.gerakan);
  }, [perintah]);

  useEffect(() => {
    adegan.current?.aturZoom(zoom);
  }, [zoom]);

  useEffect(() => {
    adegan.current?.aturKamera(kamera);
  }, [kamera]);

  // Roda mouse / trackpad = zoom (roda.ts).
  useEffect(() => {
    const el = wadah.current;
    return el ? pasangRodaZoom(el, onZoom) : undefined;
  }, [onZoom]);

  return (
    <div ref={wadah} data-testid="kantor" style={{ position: 'absolute', inset: 0 }}>
      {muat.tahap === 'gagal' && (
        <p role="alert" className="pesan-gagal">
          {PESAN_GAGAL}
        </p>
      )}
    </div>
  );
}
