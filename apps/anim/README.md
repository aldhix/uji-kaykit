# apps/anim

Skrip Blender (bpy, headless) untuk sprite uji KayKit.

Persiapan (sekali): Blender 5.3.1 di `~/blender/blender-5.3.1-linux-x64/` (path di variabel `BLENDER` di `run.sh`), lalu Pillow di Python Blender:
`~/blender/blender-5.3.1-linux-x64/5.3/python/bin/python3.13 -m pip install pillow`

| Perintah | Hasil |
|---|---|
| `apps/anim/run.sh ekstrak` | ZIP `assets/kaykit/*.zip` → `assets/kaykit/ekstrak/` (sekali; jalan ulang dilewati) |
| `apps/anim/run.sh cek` | versi Blender, cocok/tidak kerangka 6 karakter vs Rig_Medium, daftar klip |
| `apps/anim/run.sh pratinjau` | `out/pratinjau/<Karakter>.png`, `meja.png`, `semua.png` |

Klip diambil dari `.glb` Character Animations (sudah dipanggang ke 23 tulang), bukan dari `.blend` SOURCE (digerakkan tulang IK, pose dasar beda).
Unit test (fungsi murni, tanpa Blender): `scripts/run.sh anim test`.
