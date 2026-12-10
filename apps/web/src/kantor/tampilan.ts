// Hitungan zoom murni (tombol − / + dan roda mouse).
export const ZOOM_MIN = 0.5;
export const ZOOM_MAX = 2;
export const ZOOM_LANGKAH = 0.25;

export function ubahZoom(zoom: number, arah: 1 | -1): number {
  const baru = Math.round((zoom + arah * ZOOM_LANGKAH) * 100) / 100;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, baru));
}

export function teksZoom(zoom: number): string {
  return `${zoom.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}×`;
}
