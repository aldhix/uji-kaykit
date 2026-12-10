import {
  AnimationAction,
  AnimationMixer,
  Color,
  DirectionalLight,
  HemisphereLight,
  Material,
  Mesh,
  NeutralToneMapping,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  SkinnedMesh,
  Timer,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GERAKAN, type Gerakan, type ModelSiap, type SisiKamera } from '../types/model';
import { arahKamera, type ArahKamera } from './kamera';
import { PengendaliAksi } from './pengendaliAksi';

const LATAR = 0xf3f4f6;
/** Isi memenuhi ±80% layar pada zoom 1×. */
const BAGIAN_LAYAR = 0.8;
const RUANG_KEPALA = 0.3;

interface Isi {
  pusat: Vector3;
  lebar: number;
  tinggi: number;
}

/** Adegan 3D kantor tanpa React: renderer, kamera ortografis, cahaya, bayangan, animasi. Panggil `lepas()` saat selesai. */
export class Adegan3D {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly kamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  private readonly mixer: AnimationMixer;
  private readonly pengendali: PengendaliAksi<AnimationAction>;
  private readonly timer = new Timer();
  private readonly matahari = new DirectionalLight(0xffffff, 2.0);
  private isi: Isi;
  private sudut: ArahKamera;
  private sisi: SisiKamera;
  /** Isi per sisi kamera (model tetap, jadi hasilnya tetap). */
  private readonly cacheIsi: Partial<Record<SisiKamera, Isi>> = {};
  private readonly sisa: { dispose(): void }[] = [];
  private zoom = 1;
  private dilepas = false;

  constructor(private readonly wadah: HTMLElement, private readonly model: ModelSiap, sisi: SisiKamera) {
    this.sisi = sisi;
    this.sudut = arahKamera(sisi);
    this.isi = { pusat: new Vector3(), lebar: 1, tinggi: 1 };
    this.renderer = new WebGLRenderer({ antialias: true });
    try {
    this.renderer.setPixelRatio(window.devicePixelRatio || 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.toneMapping = NeutralToneMapping;
    this.wadah.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.display = 'block';

    this.scene.background = new Color(LATAR);
    this.scene.add(new HemisphereLight(0xffffff, 0xd6cfc7, 2.2));
    const matahari = this.matahari;
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(2048, 2048);
    matahari.shadow.radius = 6;
    matahari.shadow.bias = -0.0005;
    Object.assign(matahari.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 });
    this.scene.add(matahari);
    const lantai = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.12 }));
    lantai.rotation.x = -Math.PI / 2;
    lantai.receiveShadow = true;
    this.scene.add(lantai);
    this.sisa.push(lantai.geometry, lantai.material as Material, matahari.shadow);

    this.scene.add(this.model.scene);
    this.model.scene.traverse((o) => {
      if (o instanceof Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (o instanceof SkinnedMesh) o.frustumCulled = false;
      }
    });
    this.terapkanSudut();

    this.mixer = new AnimationMixer(this.model.scene);
    const aksi = {} as Record<Gerakan, AnimationAction>;
    for (const g of GERAKAN) {
      const klip = this.model.animations.find((a) => a.name === g);
      if (!klip) throw new Error(`Klip ${g} tidak ada`);
      aksi[g] = this.mixer.clipAction(klip);
    }
    this.pengendali = new PengendaliAksi(aksi);

    this.ukuranUlang();
    this.renderer.setAnimationLoop(() => this.gambar());
    } catch (e) {
      this.lepasRenderer();
      throw e;
    }
  }

  /** Batas isi di ruang kamera dari titik perabot (karakter tidak dihitung; diberi ruang kepala di atas). */
  private hitungIsi(): Isi {
    this.model.scene.updateMatrixWorld(true);
    const { arah, atas } = this.sudut;
    const kanan = new Vector3().crossVectors(arah, atas).normalize();
    const titik: Vector3[] = [];
    this.model.scene.traverse((o) => {
      if (!(o instanceof Mesh) || o instanceof SkinnedMesh) return;
      const pos = o.geometry.attributes.position;
      if (!pos) return;
      for (let k = 0; k < pos.count; k++) titik.push(new Vector3().fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld));
    });
    const pusat = titik.reduce((a, b) => a.add(b), new Vector3()).divideScalar(Math.max(1, titik.length));
    let x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity;
    for (const t of titik) {
      const p = t.clone().sub(pusat);
      const px = p.dot(kanan), py = p.dot(atas);
      x1 = Math.min(x1, px); x2 = Math.max(x2, px); y1 = Math.min(y1, py); y2 = Math.max(y2, py);
    }
    if (titik.length === 0) return { pusat, lebar: 1, tinggi: 1 };
    y2 += RUANG_KEPALA;
    pusat.addScaledVector(kanan, (x1 + x2) / 2).addScaledVector(atas, (y1 + y2) / 2);
    return { pusat, lebar: x2 - x1, tinggi: y2 - y1 };
  }

  mainkan(gerakan: Gerakan): void {
    if (!this.dilepas) this.pengendali.mainkan(gerakan);
  }

  /** Pasang arah kamera, `up`, cahaya, lalu hitung ulang isi untuk sisi itu. */
  private terapkanSudut(): void {
    this.kamera.up.copy(this.sudut.atas);
    this.matahari.position.copy(this.sudut.cahaya);
    this.isi = this.cacheIsi[this.sisi] ??= this.hitungIsi();
  }

  aturKamera(sisi: SisiKamera): void {
    if (this.dilepas) return;
    if (sisi === this.sisi) return;
    this.sisi = sisi;
    this.sudut = arahKamera(sisi);
    this.terapkanSudut();
    this.ukuranUlang();
  }

  aturZoom(zoom: number): void {
    this.zoom = zoom;
    this.ukuranUlang();
  }

  ukuranUlang(): void {
    if (this.dilepas) return;
    const w = this.wadah.clientWidth, h = this.wadah.clientHeight;
    if (w <= 0 || h <= 0) return;
    this.renderer.setSize(w, h);
    const skala = Math.min((w * BAGIAN_LAYAR) / this.isi.lebar, (h * BAGIAN_LAYAR) / this.isi.tinggi); // px per satuan
    Object.assign(this.kamera, { left: -w / 2 / skala, right: w / 2 / skala, top: h / 2 / skala, bottom: -h / 2 / skala, zoom: this.zoom });
    this.kamera.position.copy(this.isi.pusat).addScaledVector(this.sudut.arah, -30);
    this.kamera.lookAt(this.isi.pusat);
    this.kamera.updateProjectionMatrix();
  }

  private gambar(): void {
    this.timer.update();
    this.mixer.update(Math.min(this.timer.getDelta(), 0.1));
    this.renderer.render(this.scene, this.kamera);
  }

  private lepasRenderer(): void {
    this.renderer.setAnimationLoop(null);
    this.renderer.forceContextLoss();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  /** Hentikan loop, lepas model dari adegan, buang renderer dan objek buatan sendiri. Geometri/material/tekstur model dibuang pemilik model (`useModel`). */
  lepas(): void {
    if (this.dilepas) return;
    this.dilepas = true;
    this.renderer.setAnimationLoop(null);
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.model.scene);
    this.scene.remove(this.model.scene);
    for (const s of this.sisa) s.dispose();
    this.timer.dispose();
    this.lepasRenderer();
  }
}
