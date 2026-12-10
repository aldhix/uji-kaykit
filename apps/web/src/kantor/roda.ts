// Zoom dengan roda mouse / trackpad. Gulir dikumpulkan per LANGKAH_RODA_PX agar trackpad (banyak event kecil) tidak melompat.
export const LANGKAH_RODA_PX = 100;

export interface HasilRoda {
  /** Sisa gulir yang belum menjadi langkah (px, tanda = arah). */
  sisa: number;
  /** +1 perbesar (gulir ke atas), −1 perkecil, 0 belum cukup. */
  arah: -1 | 0 | 1;
}

/** Tambah deltaY ke sisa; ganti arah membuang sisa lama. Maks. satu langkah per event. */
export function kumpulRoda(sisa: number, deltaY: number): HasilRoda {
  const total = Math.sign(sisa) === -Math.sign(deltaY) ? deltaY : sisa + deltaY;
  if (Math.abs(total) < LANGKAH_RODA_PX) return { sisa: total, arah: 0 };
  return { sisa: total - Math.sign(total) * LANGKAH_RODA_PX, arah: total < 0 ? 1 : -1 };
}

/** Pasang listener roda (non-pasif: halaman tidak ikut bergulir). Kembalikan fungsi pelepas. */
export function pasangRodaZoom(el: EventTarget, onZoom: (arah: 1 | -1) => void): () => void {
  let sisa = 0;
  const roda = (e: Event) => {
    e.preventDefault();
    const hasil = kumpulRoda(sisa, (e as WheelEvent).deltaY);
    sisa = hasil.sisa;
    if (hasil.arah !== 0) onZoom(hasil.arah);
  };
  el.addEventListener('wheel', roda, { passive: false });
  return () => el.removeEventListener('wheel', roda);
}
