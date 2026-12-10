# apps/anim

Skrip Blender (bpy, headless) untuk sprite uji KayKit.

Persiapan (sekali): Blender 5.3.1 di `~/blender/blender-5.3.1-linux-x64/` (path di variabel `BLENDER` di `run.sh`), lalu Pillow di Python Blender:
`~/blender/blender-5.3.1-linux-x64/5.3/python/bin/python3.13 -m pip install pillow`

| Perintah | Hasil |
|---|---|
| `apps/anim/run.sh ekstrak` | ZIP `assets/kaykit/*.zip` → `assets/kaykit/ekstrak/` (sekali; jalan ulang dilewati) |
| `apps/anim/run.sh cek` | versi Blender, cocok/tidak kerangka 6 karakter vs Rig_Medium, daftar klip |
| `apps/anim/run.sh gerbang [diam mengetik berpikir angkat_tangan selebrasi]` | Mage duduk, kamera 55°/45°, 4× (tanpa jalan/transisi duduk) → `out/frame/`, `out/sprites/` (sheet + `atlas.json`, meja/kursi + `perabot.json`, disalin ke `apps/web/public/sprites/`), `out/gif/`, `out/waktu.md`, `out/galeri.html` |
| `apps/anim/run.sh galeri` | tulis ulang `out/galeri.html` (buka: `cd out && python3 -m http.server`) |
| `apps/anim/run.sh ekspor` | adegan meja + Mage + 3 klip (diam, mengetik, berpikir; pose JSON dipanggang) → `apps/web/public/model/kantor.glb` untuk halaman three.js (F04); kontrak di `scripts/glb.py` |
| `apps/anim/run.sh pratinjau` | `out/pratinjau/<Karakter>.png`, `meja.png`, `semua.png` |

Klip diambil dari `.glb` Character Animations (sudah dipanggang ke 23 tulang), bukan dari `.blend` SOURCE (digerakkan tulang IK, pose dasar beda).
Unit test (fungsi murni, tanpa Blender): `scripts/run.sh anim test`.

Revisi gerakan mengetik: ubah `anim/mengetik.json` (rotasi tambahan derajat per tulang di atas `Sit_Chair_Idle`; `upperarm` X+ = tangan maju-naik, `lowerarm` Z = rapat ke tengah: kiri −, kanan +), lalu `apps/anim/run.sh gerbang mengetik`.
