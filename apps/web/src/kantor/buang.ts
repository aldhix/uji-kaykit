import { Mesh, Texture, type Material, type Object3D } from 'three';

/** Buang geometri, material, dan semua tekstur material milik `akar` (sumber daya GPU model). */
export function buangModel(akar: Object3D): void {
  akar.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    const bahan: Material[] = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of bahan) {
      for (const nilai of Object.values(m)) if (nilai instanceof Texture) nilai.dispose();
      m.dispose();
    }
  });
}
