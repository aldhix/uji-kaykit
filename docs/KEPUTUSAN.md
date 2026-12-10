# Keputusan project
- Proyek uji tanpa backend/deploy: aturan Hono, topologi, seeder, staging tidak berlaku. Aset KayKit di `assets/kaykit/` (bukan `~/assets`), hasil render di `out/`; keduanya tidak masuk Git.
- Karakter: **Knight** Adventurers (helm + pelindung wajah, tanpa jubah, warna asli), pengaturan `karakter` di `desk-layout.json` (Mage tetap bisa dipilih; F11).
- F01 Gerbang **lulus** (owner, 2026-12-10) tanpa revisi: kursi `chair_desk_B` biru, Mage diangkat ke dudukan, holdout meja saat duduk. F02 boleh dimulai.
- Hanya desktop/laptop (pengecualian aturan "HP dulu" kit): test UI Playwright hanya project `desktop`, tanpa test khusus HP (mis. tombol ≥ 44 px).
- Kamera: ortografis X 55° (35° dari lantai), Z 45°, meja diagonal; dibuka dari belakang (monitor ke kamera, seperti referensi), tombol ganti ke depan (F09); 1 meja + 1 karakter penuhi layar laptop; zoom.
- Fokus gerakan di meja saja: jalan, jalan keliling, dan transisi duduk dihapus; Mage mulai sudah duduk. Diuji: diam, mengetik (penentu lulus), berpikir (angkat tangan + selebrasi dihapus, owner 2026-12-11).
- Tampilan pindah ke three.js (3D langsung, mulai F04; AUDIT-2026-12-11): pose JSON dipanggang Blender jadi klip glb. Dikembangkan di proyek uji ini dulu, lalu dibawa ke inc-vibe.
- Meja lengkap (F10): `desk_large` + 2 monitor + props, posisi dan tema di `apps/anim/data/desk-layout.json` (tema pastel = `furniturebits_texture_alt_B.png`); ekspor gagal bila tangan tidak di keyboard / monitor tertutup kepala > 25%.
