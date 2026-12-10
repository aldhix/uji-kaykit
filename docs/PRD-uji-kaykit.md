# PRD uji-kaykit (sederhana)

| | |
|---|---|
| Status | Usulan, menunggu `setuju` owner |
| Tanggal | 2026-12-10 |
| Pemilik | Aldhi Xar (owner, solo) |
| Repo | `aldhix/uji-kaykit` (privat, dari template lean-vibe-kit), folder VPS `~/projects/uji-kaykit` |
| Sifat | Proyek uji coba, tanpa deploy. Satu halaman uji PixiJS lokal. |

## 1. Tujuan
Dengan **1 karakter saja**, buktikan bahwa KayKit bisa dipakai dan **gerakan kerja di meja** bisa dibuat lewat skrip Python `bpy` di **Blender CLI headless** (VPS, tanpa GPU). Setelah itu, gerakan tersebut dirender jadi sprite dari sudut kamera kantor Studio Vibe (`inc-vibe`), lalu **diputar langsung di halaman PixiJS** dengan cara yang sama seperti nanti di inc-vibe.

Hasil akhirnya adalah satu keputusan: **lanjut memakai KayKit di inc-vibe**, atau pindah ke cadangan.

## 2. Pengguna
Owner sendiri. Owner menilai hasil lewat halaman uji PixiJS dan galeri GIF di browser (port forwarding VS Code).

## 3. Aset (ZIP di VPS `~/assets/kaykit/`)
| Paket | Versi | Dipakai untuk |
|---|---|---|
| KayKit Character Animations | Source (dibeli, ada `.blend`) | Klip bawaan (jalan, idle, duduk, melambai, interaksi) + nama tulang |
| KayKit Adventurers | gratis | **1 karakter** yang paling cocok jadi pegawai kantor, aksesori fantasi dilepas |
| KayKit Furniture Bits | **Extra** (dibeli) | **Meja komputer dari set gaming/komputer** (meja, monitor, keyboard, kursi) untuk uji ini |

- Karakter dan perabot dipakai sebagai `.gltf`. Hasil ekstrak ZIP tidak masuk Git. Lisensi disebut di README.
- Warna baju: biru manajer `#2563EB`. **Tanpa oranye.**

## 4. Gerakan kerja di meja (cakupan uji ini)
| Gerakan | Dasar | Kapan dipakai di inc-vibe |
|---|---|---|
| jalan ke meja lalu duduk | bawaan jalan + duduk, disambung | subagen dipanggil, kembali dari istirahat |
| duduk idle (napas, sesekali menoleh) | bawaan duduk | menunggu di meja |
| **mengetik** | custom dari duduk | menulis/mengubah file |
| berpikir/melihat layar (dagu di tangan, condong ke monitor) | custom dari duduk | membaca file, merencanakan |
| angkat tangan sambil duduk | custom dari melambai | menunggu izin owner |
| selebrasi kecil (kepalan tangan/kedua tangan naik) | custom dari duduk | test lulus, tugas selesai |

**Nanti (tidak diuji sekarang):** gerakan istirahat, yaitu makan, minum/ngopi, membaca buku, main game, tidur siang, shalat, dan membawa piring/kertas. Gerakan ini baru dikerjakan bila uji ini lulus.

## 5. Kamera dan output
- Kamera **ortografis**, dari depan (azimuth 0°), menunduk **52°**. Latar transparan, garis tepi gelap bila mudah, ±256 px per frame, ±8 frame per gerakan.
- Arah: jalan dalam 4 arah (depan, belakang, kanan; kiri = cermin). Gerakan di meja: depan + serong 40° (sisi lain = cermin), karakter duduk di kursi menghadap meja + monitor.
- Untuk tiap gerakan: frame PNG, sprite sheet + `atlas.json` (frame, titik jangkar di kaki), dan GIF.
- `out/galeri.html` menampilkan semua GIF dengan label gerakan, arah, waktu render, dan ✓/✗.
- **Halaman uji PixiJS** (`apps/web`, lihat §6): satu petak lantai, meja komputer, dan karakter. Karakter berjalan ke meja, duduk, lalu mengetik. Animasi bisa diganti lewat tombol (satu tombol per gerakan). Halaman ini memuat sprite sheet + `atlas.json` hasil Blender dan menguji:
  - titik jangkar kaki: karakter berdiri/duduk tepat di petak dan kursi, tidak melayang;
  - urutan kedalaman menurut y: karakter di belakang meja tertutup meja, di depan meja menutupi meja;
  - zoom (mis. 0,5×–2×): sprite tetap tajam dan posisi tidak bergeser;
  - rumus proyeksi petak (lebar L, tinggi L × sin 52°) di satu file, sama dengan yang nanti dipakai inc-vibe.
- Revisi dilakukan dengan mengubah data pose `anim/<gerakan>.json`, lalu menjalankan ulang skrip.
- Waktu tiap tahap dicatat di `out/waktu.md`.

## 6. Teknis singkat
- Blender versi stabil terbaru untuk Linux (dicek di blender.org), dipasang di `~/blender/`. Path-nya disimpan di satu variabel `BLENDER` di `run.sh`.
- Render memakai Workbench atau Cycles CPU.
- `PROJECT.yaml` berisi dua app:
  - `anim` (type `library`, Python): skrip `scripts/*.py`, `gerakan.json`, `anim/*.json`. `commands.test` = unit test Python untuk fungsi murni (baca data pose, hitung kamera, susun atlas).
  - `web` (type `web`, Vite + React + TypeScript + PixiJS lewat `@pixi/react`, versi stabil terbaru, cek dokumentasi resmi; tanpa backend): halaman uji. Kantor = satu komponen PixiJS (`<Kantor />`) di dalam app React, tombol ganti animasi = komponen React biasa, sama seperti nanti di inc-vibe. Sprite sheet + `atlas.json` disalin ke `apps/web/public/sprites/`. `commands.test` = unit test (Vitest) untuk rumus proyeksi, urutan kedalaman, dan pembaca atlas. `commands.e2e` = 1–2 test Playwright (halaman tampil, tombol ganti animasi). `commands.dev` dipakai `scripts/dev.sh`.
- three.js tidak dipakai, kecuali render sprite dipilih lewat three.js. Galeri GIF tetap dibuka dengan `python3 -m http.server`.

## 7. Syarat lulus (dinilai jujur di laporan akhir)
1. Karakter cocok sebagai pegawai kantor setelah aksesori dilepas.
2. Gerakan meyakinkan, terutama mengetik.
3. Render satu gerakan selesai dalam beberapa menit.
4. Revisi cukup satu putaran.
5. Di halaman PixiJS: karakter berjalan ke meja, duduk, dan mengetik dengan jangkar kaki, urutan kedalaman, dan zoom yang benar.

## 8. Cadangan
1. Gerakan custom gagal → retarget dari Mixamo (owner mengunduh manual dengan akunnya, mis. "Typing").
2. Masih gagal → pakai pose duduk bawaan + efek 2D di PixiJS inc-vibe (gelembung ikon, titik-titik mengetik).
3. Kerangka Adventurers tidak cocok dengan Character Animations → retarget di Blender. Bila gagal → Kenney Mini Characters.

## 9. ROADMAP usulan
| No | Fitur | Estimasi |
|---|---|---|
| F00 | Setup: `PROJECT.yaml` (app `anim` + `web`), kerangka halaman React + `@pixi/react` (Vite + TS), README, pasang Blender headless, ekstrak aset, cek kerangka karakter vs Character Animations, `run.sh`, meja komputer Furniture Bits Extra + kursi | ±75 mnt |
| F01 | MVP: **Gerbang**: render jalan (bawaan) + duduk + mengetik custom dari kamera 52° (depan + serong 40°), galeri, **halaman PixiJS**: karakter jalan ke meja → duduk → mengetik, tombol ganti animasi, jangkar kaki, urutan kedalaman, zoom; satu putaran revisi. Lanjut hanya bila owner bilang lulus | ±120 mnt |
| F02 | MVP: Gerakan kerja lain: duduk idle, berpikir/melihat layar, angkat tangan, selebrasi kecil (+ jalan 4 arah); semua masuk tombol halaman PixiJS, galeri akhir, laporan + rekomendasi lanjut KayKit/tidak + daftar file yang bisa dipindah ke inc-vibe | ±75 mnt |

Semua fitur memakai **1 karakter yang sama**. Total ±4,5 jam kerja Claude. Tidak ada fitur `Kelola:`. Aset sudah dibeli, jadi setelah F02 owner memutuskan lanjut memakai KayKit di inc-vibe atau pindah ke cadangan.
