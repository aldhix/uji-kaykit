/** Titik jangkar kaki sprite (pecahan 0–1 dari lebar/tinggi gambar), dihitung skrip Blender (apps/anim kamera.jangkar). */
export interface Jangkar {
  x: number;
  y: number;
}

export const BAWAH_TENGAH: Jangkar = { x: 0.5, y: 1 };

function angka(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function bacaJangkar(data: unknown): Jangkar {
  if (typeof data !== 'object' || data === null || !('jangkar' in data)) return BAWAH_TENGAH;
  const j: unknown = data.jangkar;
  if (typeof j !== 'object' || j === null || !('x' in j) || !('y' in j)) return BAWAH_TENGAH;
  return angka(j.x) && angka(j.y) ? { x: j.x, y: j.y } : BAWAH_TENGAH;
}
