# Laporan uji KayKit (F00–F02)

Tujuan uji (PRD): buktikan 1 karakter KayKit (Mage, baju `#2563EB`) bisa diberi gerakan kerja di meja lewat `bpy` di Blender CLI headless (VPS, tanpa GPU), dirender jadi sprite kamera ortografis 52°, lalu diputar di PixiJS seperti nanti di inc-vibe.
Lihat hasilnya: `out/galeri.html` (`cd out && python3 -m http.server`) dan halaman `/` (`scripts/dev.sh`).

## 1. Hasil per gerakan
| Gerakan | Dasar | Arah | Frame · fps | Waktu render* | Catatan |
|---|---|---|---|---|---|
| jalan | klip `Walking_A` | depan, serong, belakang, samping (kiri = cermin) | 8 · 7,5 | 21 dtk (4 arah) | Jangkar kaki pas, tidak melayang. |
| duduk | klip `Sit_Chair_Down` | depan, serong | 8 · 8,7 | 12 dtk | Mage diangkat 0,22 ke dudukan kursi (tinggi kursi ≠ klip). |
| diam | klip `Sit_Chair_Idle` | depan, serong | 8 · 2,2 | 11 dtk | 8 frame agar sheet ≤ 4096 px (batas tekstur WebGL HP), gerak napas jadi agak patah. |
| mengetik | pose JSON | depan, serong | 8 · 10 | 11 dtk | Lulus owner di F01 tanpa revisi. |
| berpikir | pose JSON | depan, serong | 8 · 6 | 11 dtk | Tangan menopang dagu + kepala bergoyang; tangan sebagian tertutup kepala karena kamera dari atas. |
| angkat tangan | pose JSON | depan, serong | 8 · 8 | 22 dtk | Tangan kanan di atas kepala, melambai kecil. |
| selebrasi | pose JSON | depan, serong | 8 · 10 | 20 dtk | Kedua tangan naik-turun di samping kepala. |

\* Termasuk memuat adegan; CPU VPS, tanpa GPU. Rincian di `out/waktu.md`.

## 2. Syarat lulus PRD §7 (penilaian jujur)
| Syarat | Hasil |
|---|---|
| 1. Karakter cocok jadi pegawai kantor | ✓ Mage tanpa aksesori + baju biru (F00, owner setuju). |
| 2. Gerakan meyakinkan | Mengetik ✓ (owner, F01). Berpikir/angkat tangan/selebrasi: **menunggu penilaian owner** (UAT F02). |
| 3. Render satu gerakan beberapa menit | ✓ 11–22 detik per gerakan (kedua arah). |
| 4. Revisi cukup satu putaran | ✓ sejauh ini. Pose F02 disetel Claude 2–3 kali sebelum ditunjukkan (±1 menit per coba); sumbu tulang kini terdokumentasi (lihat §5). |
| 5. Halaman PixiJS: jalan, duduk, mengetik, jangkar, kedalaman, zoom | ✓ (F01) + 7 gerakan dan jalan keliling 4 arah (F02). |

## 3. Rekomendasi
**Lanjut memakai KayKit di inc-vibe** (sementara; final setelah owner menilai pose F02).
- Alasan: aset dan kerangka cocok tanpa retarget, render cepat di VPS tanpa GPU, pose baru cukup ditulis di JSON, sprite dan rumus proyeksi sudah terbukti di PixiJS.
- Risiko: pose buatan sendiri tetap kaku dibanding klip bawaan; gerakan dekat wajah (dagu) kurang terlihat dari kamera 52°. Klip panjang (mis. `Sit_Chair_Idle` 3,6 dtk) perlu dipotong agar sheet ≤ 4096 px, atau sheet dibuat beberapa baris.
- Bila owner menilai pose F02 kurang: cadangan PRD §8 no. 1 (retarget Mixamo, mis. "Thinking", "Cheering While Sitting") hanya untuk gerakan itu; sisanya tetap KayKit.

## 4. File yang bisa dipindah ke inc-vibe
| File | Isi | Catatan pindah |
|---|---|---|
| `apps/anim/scripts/adegan.py`, `kamera.py` | muat karakter/perabot, kamera ortografis 52°, render transparan, fungsi proyeksi | pakai apa adanya |
| `apps/anim/scripts/pose.py` | baca/validasi pose JSON + interpolasi | pakai apa adanya |
| `apps/anim/scripts/atlas.py`, `galeri.py` | susun sheet/atlas, galeri GIF | ubah daftar gerakan/arah sesuai inc-vibe |
| `apps/anim/scripts/gerbang.py`, `run.sh` | render semua gerakan × arah + meja/kursi | pola dipakai; nama karakter/perabot jadi parameter |
| `apps/anim/anim/*.json` | pose mengetik, berpikir, angkat tangan, selebrasi | pakai apa adanya (rig Medium) |
| `apps/anim/tests/` | unittest fungsi murni | ikut dipindah |
| `apps/web/src/kantor/proyeksi.ts` | **satu sumber** rumus petak (L, L × sin 52°) + urutan kedalaman | pakai apa adanya |
| `apps/web/src/types/sprite.ts`, `kantor/atlas.ts`, `kantor/muat.ts` | tipe kontrak atlas, pembaca + validasi, muat tekstur | pakai apa adanya |
| `apps/web/src/kantor/Karakter.tsx`, `tampilan.ts` | AnimatedSprite berjangkar, zoom + skala otomatis HP | pakai apa adanya |
| `apps/web/src/kantor/alur.ts`, `Dunia.tsx` | alur jalan → duduk → gerakan, rute keliling | contoh pola; inc-vibe butuh rute dari pathfinding |
| `apps/web/public/sprites/` | sheet + `atlas.json` + `perabot.json` | hasil render; buat ulang di inc-vibe dengan `run.sh` |

Tidak perlu dipindah: `cek_kerangka.py`, `ekstrak.py`, `pratinjau.py` (khusus uji ini), `PanelTombol.tsx` (tombol uji).

## 5. Catatan teknis untuk pose berikutnya
- Pose = rotasi tambahan (derajat, Euler XYZ lokal tulang) di atas `Sit_Chair_Idle` frame 1.
- Lengan kanan: `upperarm.r` [52, 0, −131] = tegak ke atas; [70, 0, 55] + `lowerarm.r` Z 30 = tangan di dagu; [53, 0, −9] = ke samping. Siku = sumbu Z `lowerarm` (kanan +, kiri −).
- Lengan kiri: `upperarm.l` [47, 0, 113] = tegak ke atas.
- Cara cepat mencari pose: hitung posisi tangan di Blender tanpa render (cari rotasi terdekat ke titik tujuan), baru render.
