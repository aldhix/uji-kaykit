# F03 Kamera diagonal — plan

Estimasi: Claude ±120 menit · Anda ±15 menit · kuota berat · jalur fitur
Tampilan dulu: tidak · Keputusan owner (2026-12-10, `setuju` AUDIT-2026-12-10): kamera X 55°/Z 45° · baris F03 · hapus Depan/Serong · sprite besar · revisi: 1 meja penuh layar, monitor ke kamera, Mage membelakangi kamera

## Kriteria terima
- ☐ `run.sh gerbang` merender ulang semua sprite F01 + F02 dengan kamera X 55°/Z 45°, 512 px per petak (4×), frame dipotong rapat di sekitar Mage, sheet ≤ 8192 px; galeri + GIF ikut diperbarui.
- ☐ Halaman `/`: 1 meja diagonal, monitor menghadap kamera, kursi di depan meja, Mage duduk membelakangi kamera; meja + Mage memenuhi ±80% layar laptop 1280×800 pada zoom 1×; kaki/kursi/meja tidak melayang.
- ☐ Jalan ke meja dan Jalan keliling mengelilingi meja, sprite jalan sesuai arah (depan/belakang/kanan/kiri, tanpa cermin), urutan kedalaman benar (Mage tertutup meja saat lewat di belakangnya, menutupi meja saat di depannya); saat duduk sandaran kursi menutup punggung Mage (holdout kursi).
- ☐ Tombol Depan/Serong hilang; semua 7 gerakan tetap jalan.
- ☐ Zoom: tombol − / + (0,5×–2×) dan roda mouse; pada 2× sprite tetap tajam (tidak buram).

## Contoh kasus aturan bisnis
- Bila zoom 2×, maka sprite tampil ±1:1 dengan gambar 4× (tidak diperbesar dari resolusi rendah).
- Bila Mage berjalan di belakang meja (sisi monitor), maka ia tertutup meja; di sisi kursi, ia menutupi meja.

## Kasus uji
- Proyeksi Python (`kamera.py`) = TS (`proyeksi.ts`) untuk 4 titik contoh; jangkar kaki dari Blender cocok rumus (unittest + Vitest).
- Urutan kedalaman = x + y (Vitest); atlas tanpa salah satu dari 4 arah jalan baru → `null` + pesan gagal.
- Roda mouse beruntun cepat → zoom berhenti di batas 0,5×/2×; halaman ditinggal → listener roda dilepas.

## Test UI (desktop)
- Alur utama: Berjalan → Duduk → Mengetik, 1 meja penuh layar (screenshot).
- Roda mouse ke atas 2× → nilai zoom naik 0,5; tombol Depan/Serong tidak ada.
- Jalan keliling → kembali Duduk.

## Task
1. anim (sesi utama): `kamera.py` proyeksi 55°/45° + jangkar umum, `adegan.py` kamera baru, `gerbang.py` set diputar 180° + objek meja saja diputar balik 180° di tengahnya (laci menghadap karakter, owner 2026-12-10) + holdout kursi (bukan meja), `atlas.py` arah jalan baru + 512 px/petak + sheet 8192, frame rapat + unittest; render semua.
2. web (subagen `frontend`, paralel dgn 1, mock = kontrak): `proyeksi.ts`, `tata.ts` 1 meja diputar + rute keliling meja, `alur.ts` arah grid + `urutanZ` (meja < Mage < kursi saat duduk), `Dunia`/`Kantor` skala sprite, zoom roda, hapus arah dari panel/App, e2e.

## Kontrak data sprite (berubah dari F01/F02; file statis `public/sprites/`)
Proyeksi petak → layar (px, 1 petak = L): `layarX = (x − y)·L·cos45°`, `layarY = (x + y)·L·sin45°·sin35° − z·L·cos35°`
(x kanan-bawah layar, y kiri-bawah layar = ke arah kamera, z naik). Urutan kedalaman = `x + y` (besar = di depan).
`atlas.json`: `px_per_petak: 512` (zoom 1× = skala muat layar ±0,55; zoom 2× ≈ 1:1).
- `jalan`: `ukuran_frame` ±640×1152 (nilai asli dari render), `arah`: `depan` (+y), `belakang` (−y), `kanan` (+x), `kiri` (−x). `serong`/`samping` dihapus, tanpa cermin.
- Gerakan duduk (6): `ukuran_frame` ±1024×1280 (rapat di kursi + Mage), `arah`: hanya `depan`. Meja/kursi: gambar diam terpisah (`perabot.json`).
Contoh entri: `"mengetik": { "fps": 10, "ulang": true, "ukuran_frame": { "w": 1024, "h": 1280 }, "arah": { "depan": { "gambar": "mengetik_depan.png", "frame": 8, "jangkar": { "x": 0.5, "y": 0.62 } } } }`
`perabot.json`: `meja`/`kursi`/`titik_duduk` hanya kunci `depan`, mis. `{ "meja": { "depan": { "gambar": "meja_depan.png", "jangkar": { "x": 0.5, "y": 0.62 } } }, "kursi": { … }, "titik_duduk": { "depan": { "x": 0, "y": -0.503 } } }`
Angka jangkar di contoh = tiruan; nilai asli dari render. Data tidak lengkap → `null` → pesan "Gagal memuat sprite." (sama seperti F01).
