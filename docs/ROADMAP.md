# Roadmap

Daftar fitur dari analisis PRD/ide. Diisi Claude, satu baris per fitur, urut prioritas.
- No: `F00` = setup project (selalu baris pertama); fitur aplikasi `F01`, `F02`, …; subfitur `F01a`, `F01b`, …; urutan MVP dulu: fitur `MVP:` (alur utama, data contoh) lalu `Kelola:` (setelah owner ketik `MVP oke`)
- Status: `belum` → `sedang` (branch dibuat) → `UAT lokal` (siap diuji owner) → `staging` → `rilis`; `batal` = tidak dikerjakan (baris tetap ada). `staging`/`rilis` diisi otomatis oleh `scripts/promote.sh`.

| No | Fitur | Estimasi | Status | Branch |
|---|---|---|---|---|
| F00 | Setup: `PROJECT.yaml` (app `anim` Python + `web` Vite/React/TS/`@pixi/react`), kerangka halaman `<Kantor />`, README, Blender headless di `~/blender/`, ekstrak aset (di luar Git), cek kerangka karakter vs Character Animations, `run.sh` (`BLENDER`), meja komputer + kursi Furniture Bits Extra, Playwright, 1 baris KEPUTUSAN | ±75 mnt | staging | feat/F00-setup |
| F01 | MVP: **Gerbang**: ~~render jalan (bawaan) + duduk~~ mengetik custom, kamera ortografis 52° (depan + serong 40°), atlas + GIF + galeri; halaman PixiJS: ~~jalan ke meja → duduk →~~ mengetik (mulai sudah duduk), tombol ganti animasi, ~~jangkar kaki,~~ urutan kedalaman, zoom; 1 putaran revisi. Berhenti, tunggu owner `lulus` | ±120 mnt | staging | feat/F01-gerbang |
| F02 | MVP: Gerakan kerja lain: duduk idle, berpikir/melihat layar, angkat tangan, selebrasi kecil ~~+ jalan 4 arah~~; semua di tombol halaman PixiJS, galeri akhir, laporan + rekomendasi lanjut KayKit/tidak + daftar file yang bisa dipindah ke inc-vibe | ±75 mnt | staging | feat/F02-gerakan |
| F03 | MVP: **Kamera diagonal** (AUDIT-2026-12-10): kamera ortografis X 55°/Z 45°, render ulang sprite F01 + F02 resolusi 4×, proyeksi web isometrik, 1 meja penuh layar (monitor ke kamera, Mage membelakangi), hanya 5 gerakan di meja (KEPUTUSAN fokus meja), tanpa tombol Depan/Serong, zoom roda mouse | ±120 mnt | staging | feat/F03-kamera-diagonal |
| F04 | MVP: **three.js dasar** (AUDIT-2026-12-11): ekspor adegan F03 + 3 klip: diam, mengetik, berpikir (pose JSON dipanggang Blender → glb; angkat tangan + selebrasi dihapus dari render, galeri, dan halaman), halaman three.js menggantikan PixiJS: kamera 55°/45°, cahaya + bayangan, 3 tombol, perpindahan gerakan halus, zoom, test | ±2,5–3 jam | staging | feat/F04-threejs-dasar |
| F05 | MVP: **Kelompok 4 meja 2×2 + 4 karakter KayKit berbeda**, duduk berhadapan (putar model), lapisan otomatis — *batal: cukup di F04, fokus satu adegan (owner 2026-12-11)* | ±1,5–2 jam | batal | - |
| F06 | MVP: **Gerakan baru**: menunjuk sambil pegang tablet, bersantai (tangan di belakang kepala); tiap karakter punya gerakan sendiri — *batal: cukup di F04, fokus satu adegan (owner 2026-12-11)* | ±1–1,5 jam | batal | - |
| F07 | MVP: **Props meja** (gelas kopi, kaktus, tempat pena, buku) + papan tulis, rak, tanaman bila ada di KayKit — *batal: cukup di F04, fokus satu adegan (owner 2026-12-11)* | ±45–60 mnt | batal | - |
| F08 | Kelola: **Kustom karakter** (warna baju, ganti rambut/kepala antar karakter), setelah `MVP oke` — *batal: cukup di F04, fokus satu adegan (owner 2026-12-11)* | ±2–3 jam | batal | - |
| F09 | MVP: **Kamera depan/belakang**: tombol Depan / Belakang di halaman three.js (kamera diputar 180° mengelilingi meja, cahaya ikut sisi kamera), rapikan posisi isi dari depan; dari spike `out/spike-depan` (owner 2026-12-11) | ±45–60 mnt | UAT lokal | feat/F09-kamera-depan |
