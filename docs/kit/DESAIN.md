# Prinsip desain tetap (Lean Vibe Kit)

Berlaku untuk **semua tampilan**, tanpa perlu owner minta. Prinsip ini menang atas saran skill desain (mis. `frontend-design`).

Siapa membaca file ini:
- Subagen `frontend` (saat membuat tampilan) dan `reviewer` (saat mengecek UI): selalu.
- Sesi utama: hanya saat brainstorming fitur bertampilan, atau saat jalur ringan (fix kecil, subfitur, UI kecil) mengubah isian, tombol aksi, form, atau layout.

Preferensi tampilan khusus project (mis. pengguna utama, acuan gaya) ditulis di `docs/KEPUTUSAN.md`, bukan di sini. File ini diperbarui `scripts/upgrade-kit.sh`; jangan diedit.

| Prinsip | Aturan |
|---|---|
| Satu layar, satu tugas | Satu tugas utama dan satu tombol utama per layar. |
| Isian sedikit | Hanya yang perlu; sisanya diisi nilai bawaan. |
| Form pendek (standar HP) | **Maks. 5 isian per layar/langkah**, juga form admin (filter/cari di halaman daftar tidak dihitung). Lebih → dibagi jadi langkah (wizard), jangan ditumpuk ke bawah. Isian wajib di depan, yang opsional di bagian "Lainnya" (dilipat). |
| Pilih, bukan ketik | Pilihan (chip/daftar) daripada ketik manual. **Pilihan > 10 → daftar pilih dengan kotak cari** (searchable). Yang sudah diketahui diisi otomatis (nilai bawaan, tanggal hari ini, data sebelumnya). |
| HP dulu | Nyaman di layar HP; target sentuh ≥ 44px. |
| Bahasa sehari-hari | Label Bahasa Indonesia sehari-hari, tanpa istilah teknis. |
| Tombol aksi ringkas | **Maks. 2 tombol aksi per baris/item** (mis. Ubah, Hapus). Lebih dari 2 (mis. Lihat, Ubah, Hapus) → **semua** masuk **menu titik tiga (⋮)**, disebut juga menu kebab. Fitur yang jarang dipakai juga ditaruh di menu ini. |
| Form rapi (baku) | Komponen form bersama dibuat sekali, dipakai semua halaman. HP 1 kolom; laptop 2 kolom lebar sama; isian panjang (alamat, catatan) lebar penuh. Label selalu di atas isian, tinggi isian sama, jarak dari satu skala. Satu layar berisi 2 topik → isian dikelompokkan dengan judul kecil (wizard: 1 langkah = 1 kelompok). Tombol utama kanan bawah, Batal/Kembali di kirinya; di HP tombol selebar layar. |
| Status layar | Memuat data halaman (daftar, kartu, tabel, detail) → **skeleton loading**: kerangka abu-abu berbentuk mirip isi asli, dari satu komponen bersama (bukan teks "Memuat…" atau spinner besar). Tombol kirim/simpan → nonaktif + spinner kecil selama mengirim (cegah klik ganda). Pesan error di dekat aksi penyebabnya, hilang saat isian diubah. Setelah aksi (simpan, hapus, gagal) tampilan langsung diperbarui. Selalu ada jalan keluar (Kembali/Keluar). Label dan tombol per status mengikuti tabel status di plan. Menutup panel atau pindah tab tidak menghilangkan isian yang belum disimpan. |
| Layout utama | Dibuat sekali di fitur bertampilan pertama, lalu dipakai ulang. Navbar atas wajib; di kanannya menu akun *dropdown*: Profil, Ganti password, Logout (bila ada login; tahap MVP cukup Logout, Profil dan Ganti password ikut fitur `Kelola:`). Sidebar (bila ada) bisa diciutkan jadi ikon saja lewat tombol ikon panel kiri (mis. `PanelLeftClose`/`PanelLeftOpen` di lucide-react); nama menu muncul sebagai *tooltip*. Di HP sidebar jadi *drawer* yang dibuka lewat tombol ☰. |

Pelanggaran yang dianggap masalah oleh `reviewer`: > 5 isian dalam satu layar/langkah, daftar pilih > 10 pilihan tanpa kotak cari, > 2 tombol aksi berjejer per baris/item, layout utama tanpa navbar/menu akun dropdown/sidebar yang bisa diciutkan, form yang tidak mengikuti tata letak baku (isian tidak sejajar, lebar/tinggi beda, jarak tidak seragam, label di samping, form dibuat ulang tanpa komponen bersama), memuat data halaman tanpa skeleton loading, tombol kirim yang bisa diklik dua kali, pesan error jauh dari aksinya atau tidak hilang, tombol/label yang tidak sesuai tabel status di plan, draf isian hilang saat panel ditutup/pindah tab.
