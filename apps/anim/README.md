# apps/anim

Skrip Blender (bpy, headless) untuk model 3D uji KayKit (`kantor.glb`, three.js).

Persiapan (sekali): Blender 5.3.1 di `~/blender/blender-5.3.1-linux-x64/` (path di variabel `BLENDER` di `run.sh`), lalu Pillow di Python Blender:
`~/blender/blender-5.3.1-linux-x64/5.3/python/bin/python3.13 -m pip install pillow`

| Perintah | Hasil |
|---|---|
| `apps/anim/run.sh ekstrak` | ZIP `assets/kaykit/*.zip` → `assets/kaykit/ekstrak/` (sekali; jalan ulang dilewati) |
| `apps/anim/run.sh cek` | versi Blender, cocok/tidak kerangka 6 karakter vs Rig_Medium, daftar klip |
| `apps/anim/run.sh ekspor` | adegan meja lengkap + karakter (`karakter` di layout: knight/mage) + 3 klip (diam, mengetik, berpikir; pose JSON dipanggang) → `apps/web/public/model/kantor.glb` (three.js). Posisi meja/kursi/props + tema di `data/desk-layout.json`; ekspor gagal (glb lama tetap) bila tangan Mengetik tidak di keyboard, monitor tertutup kepala > 25%, atau karakter menembus monitor/permukaan meja. Kontrak glb: `scripts/glb.py` |
| `apps/anim/run.sh pratinjau` | `out/pratinjau/<Karakter>.png`, `meja.png`, `semua.png` |

Klip diambil dari `.glb` Character Animations (sudah dipanggang ke 23 tulang), bukan dari `.blend` SOURCE (digerakkan tulang IK, pose dasar beda).
Unit test (fungsi murni, tanpa Blender): `scripts/run.sh anim test`.

Revisi gerakan mengetik: ubah `anim/mengetik.json` (rotasi tambahan derajat per tulang di atas `Sit_Chair_Idle`; `upperarm` X+ = tangan maju-naik, `lowerarm` Z = rapat ke tengah: kiri −, kanan +), lalu `apps/anim/run.sh ekspor`.
