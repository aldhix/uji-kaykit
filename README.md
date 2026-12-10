# Uji KayKit

Proyek uji coba untuk owner: membuktikan bahwa 1 karakter KayKit bisa diberi gerakan kerja di meja (jalan, duduk, mengetik, dst.) lewat skrip `bpy` di Blender CLI headless, diekspor jadi model 3D (`kantor.glb`, gerakan dipanggang), lalu diputar di halaman uji three.js (`apps/web`) seperti nanti di kantor Studio Vibe (`inc-vibe`). Hasil akhirnya: rekomendasi lanjut memakai KayKit atau pindah ke cadangan. `apps/anim` = skrip Blender (Python), `apps/web` = halaman uji Vite + React + TypeScript + three.js.

Aset: KayKit Character Animations, KayKit Adventurers, KayKit Furniture Bits oleh [Kay Lousberg](https://kaylousberg.com), lisensi CC0 (lihat file `License.txt` di tiap ZIP). ZIP disimpan di `assets/kaykit/` dan tidak masuk Git.

Dibuat dengan Lean Vibe Kit, karya [Aldhi Xar](https://aldhixar.com). Panduan kerja (persiapan, kata pemicu, uji lokal, rilis): [docs/kit/KIT-GUIDE.md](docs/kit/KIT-GUIDE.md).
