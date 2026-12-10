import { Vector3 } from 'three';
import type { SisiKamera } from '../types/model';

// Kamera Blender F03 (Euler XYZ 55°, 0, 45°), dikonversi Blender Z-atas → three Y-atas: (x, y, z) → (x, z, −y).
const rad = (d: number) => (d * Math.PI) / 180;
const s45 = Math.sin(rad(45)), c45 = Math.cos(rad(45)), s55 = Math.sin(rad(55)), c55 = Math.cos(rad(55));

export interface ArahKamera {
  /** Arah pandang kamera. */
  arah: Vector3;
  /** Arah "atas" layar. */
  atas: Vector3;
  /** Posisi cahaya Directional (ikut sisi kamera agar wajah/punggung terang). */
  cahaya: Vector3;
}

/** Belakang = kamera F04; depan = belakang diputar 180° mengelilingi sumbu tegak (X dan Z dibalik, cahaya ikut). */
export function arahKamera(sisi: SisiKamera): ArahKamera {
  const t = sisi === 'depan' ? -1 : 1;
  return {
    arah: new Vector3(-t * s45 * s55, -c55, -t * c45 * s55),
    atas: new Vector3(-t * s45 * c55, s55, -t * c45 * c55),
    cahaya: new Vector3(-3 * t, 6, 4 * t),
  };
}
