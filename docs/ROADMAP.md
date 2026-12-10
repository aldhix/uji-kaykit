# Roadmap

Daftar fitur dari analisis PRD/ide. Diisi Claude, satu baris per fitur, urut prioritas.
- No: `F00` = setup project (selalu baris pertama); fitur aplikasi `F01`, `F02`, …; subfitur `F01a`, `F01b`, …; urutan MVP dulu: fitur `MVP:` (alur utama, data contoh) lalu `Kelola:` (setelah owner ketik `MVP oke`)
- Status: `belum` → `sedang` (branch dibuat) → `UAT lokal` (siap diuji owner) → `staging` → `rilis`; `batal` = tidak dikerjakan (baris tetap ada). `staging`/`rilis` diisi otomatis oleh `scripts/promote.sh`.

| No | Fitur | Estimasi | Status | Branch |
|---|---|---|---|---|
| F00 | Setup: `PROJECT.yaml` (app `anim` Python + `web` Vite/React/TS/`@pixi/react`), kerangka halaman `<Kantor />`, README, Blender headless di `~/blender/`, ekstrak aset (di luar Git), cek kerangka karakter vs Character Animations, `run.sh` (`BLENDER`), meja komputer + kursi Furniture Bits Extra, Playwright, 1 baris KEPUTUSAN | ±75 mnt | staging | feat/F00-setup |
| F01 | MVP: **Gerbang**: ~~render jalan (bawaan) + duduk~~ mengetik custom, kamera ortografis 52° (depan + serong 40°), atlas + GIF + galeri; halaman PixiJS: ~~jalan ke meja → duduk →~~ mengetik (mulai sudah duduk), tombol ganti animasi, ~~jangkar kaki,~~ urutan kedalaman, zoom; 1 putaran revisi. Berhenti, tunggu owner `lulus` | ±120 mnt | staging | feat/F01-gerbang |
| F02 | MVP: Gerakan kerja lain: duduk idle, berpikir/melihat layar, angkat tangan, selebrasi kecil ~~+ jalan 4 arah~~; semua di tombol halaman PixiJS, galeri akhir, laporan + rekomendasi lanjut KayKit/tidak + daftar file yang bisa dipindah ke inc-vibe | ±75 mnt | staging | feat/F02-gerakan |
| F03 | MVP: **Kamera diagonal** (AUDIT-2026-12-10): kamera ortografis X 55°/Z 45°, render ulang sprite F01 + F02 resolusi 4×, proyeksi web isometrik, 1 meja penuh layar (monitor ke kamera, Mage membelakangi), hanya 5 gerakan di meja (KEPUTUSAN fokus meja), tanpa tombol Depan/Serong, zoom roda mouse | ±120 mnt | UAT lokal | feat/F03-kamera-diagonal |
