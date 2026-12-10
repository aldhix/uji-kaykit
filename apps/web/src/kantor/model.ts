import { useEffect, useState } from 'react';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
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
    const gagal = () => {
      if (!batal) setStatus({ tahap: 'gagal' });
    };
    new GLTFLoader().load(
      url,
      (gltf) => {
        const objek: string[] = [];
        gltf.scene.traverse((o) => objek.push(o.name));
        if (cekModel(gltf.animations.map((a) => a.name), objek).length > 0) return gagal();
        if (!batal) setStatus({ tahap: 'siap', model: { scene: gltf.scene, animations: gltf.animations } });
      },
      undefined,
      gagal,
    );
    return () => {
      batal = true;
    };
  }, [url]);

  return status;
}
