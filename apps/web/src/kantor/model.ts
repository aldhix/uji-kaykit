import type { Group } from 'three';
import { useEffect, useState } from 'react';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buangModel } from './buang';
import { GERAKAN, OBJEK_WAJIB, URL_MODEL, type StatusMuat } from '../types/model';

/** Nama klip/objek wajib yang tidak ada di glb (kosong = model valid). */
export function cekModel(namaKlip: readonly string[], namaObjek: readonly string[]): string[] {
  return [...GERAKAN.filter((k) => !namaKlip.includes(k)), ...OBJEK_WAJIB.filter((o) => !namaObjek.includes(o))];
}

/** Muat glb sekali; HTTP gagal, glb rusak, atau klip/objek wajib tidak ada → `gagal`. */
export function useModel(url: string = URL_MODEL): StatusMuat {
  const [status, setStatus] = useState<StatusMuat>({ tahap: 'memuat' });

  useEffect(() => {
    let batal = false;
    let dimuat: Group | null = null;
    const gagal = () => {
      if (!batal) setStatus({ tahap: 'gagal' });
    };
    new GLTFLoader().load(
      url,
      (gltf) => {
        if (batal) return buangModel(gltf.scene); // datang setelah halaman ditinggal
        const objek: string[] = [];
        gltf.scene.traverse((o) => objek.push(o.name));
        if (cekModel(gltf.animations.map((a) => a.name), objek).length > 0) {
          buangModel(gltf.scene);
          return gagal();
        }
        dimuat = gltf.scene;
        setStatus({ tahap: 'siap', model: { scene: gltf.scene, animations: gltf.animations } });
      },
      undefined,
      gagal,
    );
    return () => {
      batal = true;
      if (dimuat) buangModel(dimuat);
    };
  }, [url]);

  return status;
}
