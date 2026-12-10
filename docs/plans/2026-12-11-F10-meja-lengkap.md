# F10 Meja lengkap 2 monitor — plan

Estimasi: Claude ±2 jam · Anda ±20 menit · kuota berat · jalur fitur
Tampilan dulu: tidak · Keputusan owner (2026-12-11, `ikut saran`): meja disusun dari **model satuan** (bukan `desk_large_decorated`, karena satu objek padu dan props tidak bisa digeser), posisi di **`desk-layout.json`**; halaman dibuka dari **belakang** (revisi F09: `KAMERA_AWAL = 'belakang'`, tombol tetap); acuan `docs/referensi/meja-2-monitor.png`; tema **pastel** = `furniturebits_texture_alt_B.png` (KEPUTUSAN F03); setelah jadi **berhenti, tunjukkan ke owner**. Branch dari `feat/F09-kamera-depan` (promosikan berurutan: fix → F09 → F10).

## Model (Furniture Bits Extra, `Assets/gltf/`)
`desk_large` (berlaci 2 sisi) · `monitor` ×2 · `mousepad_large_B` · `keyboard` · `mouse` · `mug_A` · `cactus_small_A` · `gameconsole_handheld` · `lamp_desk` · `chair_desk_B` (kursi tetap, KEPUTUSAN F01).

## Kriteria terima
- ☐ Meja panjang berlaci 2 sisi; 2 monitor berdampingan di tepi belakang; alas mouse + keyboard + mouse; cangkir kiri keyboard; kaktus ujung kiri; stik game + lampu ujung kanan; kursi di depan meja — susunan seperti referensi.
- ☐ Semua posisi/putaran props di `apps/anim/data/desk-layout.json`; geser satu angka + `run.sh ekspor` → props pindah (tanpa ubah kode).
- ☐ Tema satu pengaturan `"tema": "pastel"` di file yang sama (pilihan: `bawaan`, `cerah`, `pastel`, `abu`); semua perabot + props memakai tekstur tema itu.
- ☐ Mage duduk di kursi, tangan saat Mengetik pas di atas keyboard (tidak menembus / melayang).
- ☐ Dari kamera belakang (bawaan), kepala Mage tidak menutupi kedua monitor (masing-masing ≤ 25% tertutup).

## Contoh kasus
- Bila `tema` diganti `cerah` lalu `run.sh ekspor`, maka meja, kursi, dan semua props berganti tekstur bersama.
- Bila nama model di layout salah atau tema tidak dikenal, maka `run.sh ekspor` gagal dengan pesan jelas (glb lama tidak ditimpa).

## Kasus uji
- Layout tidak valid (model tidak ada di daftar, posisi bukan 3 angka, tema asing) → `ValueError` (unittest `baca_layout`).
- Ekspor mengukur jarak telapak tangan ke permukaan keyboard (≤ 0,08) dan persen monitor tertutup kepala dari kamera belakang (≤ 25%) → gagal bila lewat batas.
- `cek_glb`: objek wajib baru (`desk_large`, 2 monitor, `keyboard`, `chair_desk_B`, `Mage_Body`), ukuran ≤ 1 MB.

## Task
1. anim (sesi utama, ±75 mnt): `data/desk-layout.json` + `scripts/layout.py` (baca + validasi, fungsi murni) + unittest; `set_kantor.py` baca layout + tema; Mage digeser ke depan keyboard; ukur tangan/monitor saat ekspor; `glb.py` objek wajib baru; ekspor.
2. web (subagen `frontend`, ±20 mnt): `types/model.ts` `OBJEK_WAJIB` disamakan; e2e screenshot belakang + depan; isi tetap ±80% layar.
3. KEPUTUSAN: meja lengkap dari layout JSON, tema pastel lewat satu pengaturan.

## Kontrak data (tidak dihitung dalam batas plan)
`apps/anim/data/desk-layout.json`: `{ "tema": "pastel", "meja": {"model": "desk_large", "posisi": [x,y,z], "putar": derajat}, "kursi": {...}, "props": [ {"model": "monitor", "posisi": [x,y,z], "putar": derajat}, … ] }`. Satuan Blender (petak), pusat meja di 0,0, kursi di +Y, z atas, sebelum set diputar 180°. Tema → tekstur: bawaan `furniturebits_texture.png`, cerah `_alt_A`, pastel `_alt_B`, abu `_alt_C`.
glb: klip tetap `diam`, `mengetik`, `berpikir`; akar `Akar`; tanpa kamera/cahaya.
