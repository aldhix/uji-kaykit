# F03 Kamera diagonal — plan

Estimasi: Claude ±120 menit · Anda ±15 menit · kuota berat · jalur fitur
Tampilan dulu: tidak · Keputusan owner (2026-12-10, `setuju` AUDIT-2026-12-10): kamera X 55°/Z 45° · baris F03 · hapus Depan/Serong · sprite besar · revisi: 1 meja penuh layar, monitor ke kamera, Mage membelakangi kamera · fokus 5 gerakan di meja (tanpa jalan/duduk) · tema tekstur **pastel** (`furniturebits_texture_alt_B.png`, owner 2026-12-11; `atlas.TEMA_PILIHAN`)

## Kriteria terima
- ☐ `run.sh gerbang` merender ulang semua sprite F01 + F02 dengan kamera X 55°/Z 45°, 512 px per petak (4×), frame dipotong rapat di sekitar Mage, sheet ≤ 8192 px; galeri + GIF ikut diperbarui.
- ☐ Halaman `/`: 1 meja diagonal, monitor menghadap kamera, kursi di depan meja, Mage duduk membelakangi kamera; meja + Mage memenuhi ±80% layar laptop 1280×800 pada zoom 1×; kaki/kursi/meja tidak melayang.
- ☐ Mage mulai sudah duduk (diam); urutan lapisan meja < kursi < Mage; sprite Mage = matte selisih (render penuh − perabot saja; Workbench tanpa holdout), bagian tertutup sandaran/meja terbuang, tidak ada celah/melayang di dudukan.
- ☐ Tombol Depan/Serong hilang; 5 gerakan di meja tetap jalan (diam, mengetik, berpikir, angkat tangan, selebrasi).
- ☐ Zoom: tombol − / + (0,5×–2×) dan roda mouse; pada 2× sprite tetap tajam (tidak buram).

## Contoh kasus aturan bisnis
- Bila zoom 2×, maka sprite tampil ±1:1 dengan gambar 4× (tidak diperbesar dari resolusi rendah).
- Bila halaman dibuka, maka Mage langsung duduk diam di kursi (tanpa jalan/transisi duduk).

## Kasus uji
- Proyeksi Python (`kamera.py`) = TS (`proyeksi.ts`) untuk 4 titik contoh; jangkar kaki dari Blender cocok rumus (unittest + Vitest).
- Atlas tanpa salah satu dari 5 gerakan → `null` + pesan gagal (Vitest).
- Roda mouse beruntun cepat → zoom berhenti di batas 0,5×/2×; halaman ditinggal → listener roda dilepas.

## Test UI (desktop)
- Alur utama: buka → "Duduk diam" → klik Mengetik, 1 meja penuh layar (screenshot).
- Roda mouse ke atas 2× → nilai zoom naik 0,5; tombol Depan/Serong tidak ada.

## Task
1. anim (sesi utama): `kamera.py` proyeksi 55°/45° + jangkar umum, `adegan.py` kamera baru, `gerbang.py` set diputar 180° + objek meja saja diputar balik 180° di tengahnya (laci menghadap karakter, owner 2026-12-10) + matte selisih, `atlas.py` 512 px/petak + sheet 8192, frame rapat + unittest; render semua.
2. web (subagen `frontend`, paralel dgn 1, mock = kontrak): `proyeksi.ts`, `tata.ts` 1 meja + `urutanZ` (meja < kursi < Mage), `Dunia`/`Kantor` skala sprite, zoom roda, hapus arah dari panel/App, e2e.

## Kontrak data sprite (berubah dari F01/F02; file statis `public/sprites/`)
Proyeksi petak → layar (px, 1 petak = L): `layarX = (x − y)·L·cos45°`, `layarY = (x + y)·L·sin45°·sin35° − z·L·cos35°`
(x kanan-bawah layar, y kiri-bawah layar = ke arah kamera, z naik).
`atlas.json`: `px_per_petak: 512` (zoom 1× = skala muat layar ±0,55; zoom 2× ≈ 1:1).
- Gerakan di meja (5: diam, mengetik, berpikir, angkat_tangan, selebrasi): `ukuran_frame` 1024×1536 (Mage + kursi; kursi memakai bingkai yang sama), `arah`: hanya `depan`. Meja/kursi: gambar diam terpisah (`perabot.json`).
Contoh entri: `"mengetik": { "fps": 10, "ulang": true, "ukuran_frame": { "w": 1024, "h": 1536 }, "arah": { "depan": { "gambar": "mengetik_depan.png", "frame": 8, "jangkar": { "x": 0.5, "y": 0.62 } } } }`
`perabot.json`: `meja`/`kursi` hanya kunci `depan` (`titik_duduk` dihapus), mis. `{ "meja": { "depan": { "gambar": "meja_depan.png", "jangkar": { "x": 0.5, "y": 0.62 } } }, "kursi": { … } }`
Angka jangkar di contoh = tiruan; nilai asli dari render. Data tidak lengkap → `null` → pesan "Gagal memuat sprite." (sama seperti F01).

## Catatan review (SARAN, belum dikerjakan)
- Memori GPU ±360 MB (5 sheet 8192×1536 + mipmap): bingkai bisa dirapatkan ke ±1024×1300 (isi Mage y 111–1395) bila laptop grafis bawaan terasa berat.
