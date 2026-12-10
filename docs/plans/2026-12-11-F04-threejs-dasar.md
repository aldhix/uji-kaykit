# F04 three.js dasar — plan

Estimasi: Claude ±2,5 jam · Anda ±20 menit · kuota berat · jalur fitur
Tampilan dulu: tidak · Keputusan owner (2026-12-11, `ikut saran`): tombol "Bayangan lembut" (AO) dibuang · render sprite + galeri lama tidak disentuh sampai F04 lulus (lalu dihapus sekaligus, izin terpisah) · ganti gerakan = baur 0,3 detik lalu berulang. Keputusan Claude: three.js langsung (tanpa react-three-fiber), `kantor.glb` masuk Git di `public/model/`.

## Desain (dari spike `out/spike-threejs/`)
- anim: skrip resmi `scripts/ekspor_glb.py` (`run.sh ekspor`) = spike dirapikan, hanya 3 klip; fungsi murni (daftar klip, nama berkas) dites unittest.
- web: `Kantor.tsx` dibuat ulang memakai three.js (`kantor/adegan3d.ts`: renderer, kamera ortografis X 55°/Z 45°, Hemisphere + Directional + bayangan PCF, lantai ShadowMaterial, AnimationMixer + crossFade 0,3 s). Isi ±80% layar pada zoom 1×, zoom 0,5×–2× (tombol + `roda.ts`).
- `PanelTombol`, `alur.ts`, `roda.ts`, `tampilan.ts` (zoom) dipakai ulang; `GERAKAN` jadi 3. Kode PixiJS (`Dunia`, `Karakter`, `atlas`, `muat`, `proyeksi`, `tata`) + dependensi pixi belum dihapus, hanya tidak dipakai halaman.

## Kriteria terima
- ☐ `run.sh ekspor` menghasilkan `apps/web/public/model/kantor.glb` (≤ 1 MB) berisi tepat 3 klip: `diam`, `mengetik`, `berpikir`.
- ☐ Halaman `/` (three.js): 1 meja diagonal, monitor ke kamera, Mage duduk membelakangi kamera, ada bayangan di lantai; isi ±80% layar 1280×800 pada zoom 1×.
- ☐ 3 tombol (Diam, Mengetik, Berpikir); klik → gerakan berbaur halus 0,3 detik lalu berulang; tidak ada tombol Angkat tangan/Selebrasi/Bayangan lembut.
- ☐ Zoom tombol − / + dan roda mouse (0,5×–2×), tetap tajam di 2×.
- ☐ glb gagal dimuat → pesan "Model kantor gagal dimuat. Muat ulang halaman." dan tombol gerakan nonaktif.

## Contoh kasus
- Bila tombol Mengetik diklik saat sedang Berpikir, maka Berpikir memudar 0,3 detik ke Mengetik (tanpa loncat ke pose awal).
- Bila tombol yang sama diklik lagi, maka gerakan tetap jalan (tidak macet/berhenti).

## Kasus uji
- glb tanpa salah satu klip / tanpa objek `Mage_Body` → status `gagal` (Vitest, `cekModel`).
- Klik cepat Diam→Mengetik→Berpikir → status akhir Berpikir, satu aksi aktif (Vitest dengan mixer tiruan).
- Halaman ditinggal → renderer, loop animasi, listener roda + ResizeObserver dilepas, tanpa error konsol (e2e).

## Test UI (desktop)
- Alur utama: buka → "Duduk diam" + canvas → klik Mengetik → status Mengetik (screenshot), tinggalkan halaman tanpa error.
- Hanya 3 tombol gerakan; roda mouse ke atas 2× → zoom naik 0,5.
- Mock glb gagal (404) → pesan gagal tampil, tombol nonaktif.

## Task
1. anim (sesi utama, ±40 mnt): `scripts/ekspor_glb.py` + `run.sh ekspor` + unittest; jalankan → `public/model/kantor.glb`.
2. web (subagen `frontend`, ±90 mnt): `npm i three @types/three`; `types/model.ts` (kontrak), `kantor/model.ts` (muat + `cekModel`), `kantor/adegan3d.ts`, `Kantor.tsx` baru, `App`/`PanelTombol`/`alur` 3 gerakan; Vitest + e2e (mock = glb asli).

## Kontrak data model (file statis, tidak dihitung dalam batas plan)
`GET /model/kantor.glb` (glTF biner, statis dari `public/`)
- Animasi (nama persis): `diam`, `mengetik`, `berpikir` (berulang; kunci terakhir = kunci awal).
- Objek wajib: `desk`, `monitor`, `keyboard`, `chair_desk_B`, `Mage_Body` (akar adegan `Akar`).
- Satuan: meter Blender, sumbu Y atas (glTF). Tanpa kamera/cahaya di dalam glb (diatur web).
Status muat (web, `types/model.ts`): `{ tahap: 'memuat' } | { tahap: 'siap', model } | { tahap: 'gagal' }`.
Gagal = HTTP bukan 200, glb rusak, atau klip/objek wajib tidak ada → pesan: "Model kantor gagal dimuat. Muat ulang halaman."
Label status: diam "Duduk diam", mengetik "Mengetik", berpikir "Berpikir" (satu sumber: `alur.ts`).
