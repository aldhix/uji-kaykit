# F09 Kamera depan/belakang — plan

Estimasi: Claude ±45 menit · Anda ±10 menit · kuota sedang · jalur fitur
Tampilan dulu: tidak · Keputusan owner (2026-12-11, "sudah cukup seperti yang sekarang"): tiru spike `out/spike-depan` apa adanya: halaman dibuka dari **depan**, **satu tombol bergantian** "Kamera: Depan" ↔ "Kamera: Belakang" (teks = arah sekarang), ganti kamera **langsung** (tanpa putaran). **Revisi owner (2026-12-11, saat F10): halaman dibuka dari belakang** (`KAMERA_AWAL = 'belakang'`), tombol tetap. Branch dari `fix/hapus-pixijs` (belum di staging; promosikan berurutan).

## Kriteria terima
- ☐ Halaman dibuka dari belakang (sama dengan F04); dari depan wajah Mage terlihat, tidak terpotong di atas layar.
- ☐ Tombol "Kamera: Belakang" di panel (sebelah zoom); klik → kamera depan, teks jadi "Kamera: Depan"; klik lagi → belakang.
- ☐ Ganti kamera tidak mengubah zoom dan gerakan yang sedang jalan; cahaya ikut sisi kamera (wajah/punggung terang, bayangan tetap ada).
- ☐ Saat memuat/gagal, tombol kamera nonaktif (sama dengan tombol gerakan).

## Contoh kasus
- Bila zoom 1,5× lalu kamera diganti, maka zoom tetap 1,5× dan isi tetap di tengah.
- Bila sedang Mengetik lalu kamera diganti, maka status tetap "Mengetik" (gerakan tidak diulang dari awal).

## Kasus uji
- `arahKamera('depan')` = `arahKamera('belakang')` dengan X/Z dibalik; arah cahaya ikut dibalik (Vitest, fungsi murni).
- Klik tombol kamera cepat 3× → berakhir "Kamera: Belakang", tanpa error (e2e).
- Tombol kamera nonaktif saat glb 404 (tambah ke e2e gagal yang ada).

## Test UI (desktop)
- Alur: buka → "Kamera: Depan" (screenshot `kamera-depan`) → Mengetik → klik kamera → "Kamera: Belakang", status tetap Mengetik, zoom tetap (screenshot `kamera-belakang`).

## Task
1. web (subagen `frontend`, ±40 mnt): `kantor/kamera.ts` (fungsi murni `arahKamera(sisi)` → arah, atas, posisi cahaya) + test; `adegan3d.ts` `aturKamera(sisi)` (hitung ulang isi + cahaya); `types/model.ts` tipe `SisiKamera = 'depan' | 'belakang'` + label; tombol di `PanelTombol`; state di `App`; e2e.
2. sesi utama: KEPUTUSAN baris kamera diperbarui (karakter menghadap kamera bawaan, bisa ganti belakang).

## Kontrak (tanpa API; tidak dihitung dalam batas plan)
`SisiKamera = 'depan' | 'belakang'`, bawaan `'depan'`. Label tombol: depan "Kamera: Depan", belakang "Kamera: Belakang" (satu sumber `types/model.ts`).
Depan = kamera belakang F04 diputar 180° mengelilingi sumbu tegak (arah X/Z dibalik); cahaya Directional F04 `(-3, 6, 4)` → depan `(3, 6, -4)`.
