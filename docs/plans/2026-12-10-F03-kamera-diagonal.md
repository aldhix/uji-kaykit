# F03 Kamera diagonal — plan

Estimasi: Claude ±120 menit · Anda ±15 menit · kuota berat · jalur fitur
Tampilan dulu: tidak · Keputusan owner (2026-12-10, `setuju` AUDIT-2026-12-10): kamera X 55°/Z 45° · baris F03 · hapus Depan/Serong · sprite 2×

## Kriteria terima
- ☐ `run.sh gerbang` merender ulang semua sprite F01 + F02 dengan kamera X 55°/Z 45°, 256 px per petak (2×), sheet ≤ 8192 px; galeri + GIF ikut diperbarui.
- ☐ Halaman `/`: 8 meja (2 baris × 4) tampil diagonal, muat di layar laptop 1280×800 pada zoom 1×; Mage di salah satu meja, kaki/kursi/meja tidak melayang.
- ☐ Jalan ke meja dan Jalan keliling lewat lorong antarmeja, sprite jalan sesuai arah (depan/belakang/kanan/kiri, tanpa cermin), urutan kedalaman benar (Mage di depan meja yang lebih jauh, di belakang meja yang lebih dekat).
- ☐ Tombol Depan/Serong hilang; semua 7 gerakan tetap jalan.
- ☐ Zoom: tombol − / + (0,5×–2×) dan roda mouse; pada 2× sprite tetap tajam (tidak buram).

## Contoh kasus aturan bisnis
- Bila zoom 2×, maka sprite tampil 1:1 dengan gambar 2× (tidak diperbesar dari resolusi rendah).
- Bila Mage melewati lorong di antara dua baris meja, maka ia tertutup meja baris depan dan menutupi meja baris belakang.

## Kasus uji
- Proyeksi Python (`kamera.py`) = TS (`proyeksi.ts`) untuk 4 titik contoh; jangkar kaki dari Blender cocok rumus (unittest + Vitest).
- Urutan kedalaman = x + y (Vitest); atlas tanpa salah satu dari 4 arah jalan baru → `null` + pesan gagal.
- Roda mouse beruntun cepat → zoom berhenti di batas 0,5×/2×; halaman ditinggal → listener roda dilepas.

## Test UI (desktop)
- Alur utama: Berjalan → Duduk → Mengetik, 8 meja tampil (screenshot).
- Roda mouse ke atas 2× → nilai zoom naik 0,5; tombol Depan/Serong tidak ada.
- Jalan keliling → kembali Duduk.

## Task
1. anim (sesi utama): `kamera.py` proyeksi 55°/45° + jangkar umum, `adegan.py` kamera baru, `atlas.py` arah jalan baru + 256 px + sheet 8192, ukuran frame 2× + unittest; render semua.
2. web (subagen `frontend`, paralel dgn 1, mock = kontrak): `proyeksi.ts`, `tata.ts` 8 meja + rute lorong, `alur.ts` arah grid, `Dunia`/`Kantor` banyak meja + skala sprite, zoom roda, hapus arah dari panel/App, e2e.

## Kontrak data sprite (berubah dari F01/F02; file statis `public/sprites/`)
Proyeksi petak → layar (px, 1 petak = L): `layarX = (x − y)·L·cos45°`, `layarY = (x + y)·L·sin45°·sin35° − z·L·cos35°`
(x kanan-bawah layar, y kiri-bawah layar = ke arah kamera, z naik). Urutan kedalaman = `x + y` (besar = di depan).
`atlas.json`: `px_per_petak: 256` (web menampilkan × 128/256 pada zoom 1×).
- `jalan`: `ukuran_frame 512×512`, `arah`: `depan` (+y), `belakang` (−y), `kanan` (+x), `kiri` (−x). `serong`/`samping` dihapus, tanpa cermin.
- Gerakan duduk (6): `ukuran_frame 1024×1024`, `arah`: hanya `depan`.
Contoh entri: `"mengetik": { "fps": 10, "ulang": true, "ukuran_frame": { "w": 1024, "h": 1024 }, "arah": { "depan": { "gambar": "mengetik_depan.png", "frame": 8, "jangkar": { "x": 0.5, "y": 0.62 } } } }`
`perabot.json`: `meja`/`kursi`/`titik_duduk` hanya kunci `depan`, mis. `{ "meja": { "depan": { "gambar": "meja_depan.png", "jangkar": { "x": 0.5, "y": 0.62 } } }, "kursi": { … }, "titik_duduk": { "depan": { "x": 0, "y": -0.503 } } }`
Angka jangkar di contoh = tiruan; nilai asli dari render. Data tidak lengkap → `null` → pesan "Gagal memuat sprite." (sama seperti F01).
