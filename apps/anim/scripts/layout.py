"""Baca + validasi data/desk-layout.json (F10), fungsi murni tanpa bpy.

Satuan Blender (petak), pusat meja di 0,0, kursi di +Y, z atas, sebelum set diputar 180° (set_kantor.PUTAR_SET).
"""
from scripts import glb

# Nama objek yang dibutuhkan kontrak glb (Karakter_Body berasal dari model karakter, bukan layout).
NAMA_WAJIB = tuple(n for n in glb.OBJEK_WAJIB if not n.startswith(glb.AWALAN_KARAKTER))
BATAS_TANGAN = 0.08   # jarak tegak ujung tangan ke permukaan keyboard (petak)
BATAS_TUTUP = 25.0    # persen maksimum tiap monitor tertutup kepala dari kamera belakang
TOLERANSI_TEMBUS = 0.01  # titik karakter sedalam ini di tepi objek belum dihitung tembus (petak)
TEBAL_PERMUKAAN = 0.05   # lapisan atas meja yang tidak boleh ditembus (kaki di bawah meja boleh)
BATAS_KURSI = 0.09  # karakter boleh "tenggelam" di dudukan/sandaran empuk sedalam ini (Mage lulus F10: 0,086)

# Karakter (Adventurers, Characters/gltf/<file>): bagian mesh dibuang (nama berisi kata ini) + warna baju
# (None = warna asli). Rig + klip sama untuk semua (Rig_Medium). Pengaturan `karakter` di layout (F11).
KARAKTER = {
    "mage": {"file": "Mage.glb", "buang": ("Cape", "Hat", "Icosphere"), "baju": "#2563EB"},
    "knight": {"file": "Knight.glb", "buang": ("Cape", "Icosphere"), "baju": None},
}

# Tema → tekstur Furniture Bits Extra (Assets/textures/). Satu pengaturan `tema` di layout.
TEMA = {
    "bawaan": "furniturebits_texture.png",
    "cerah": "furniturebits_texture_alt_A.png",
    "pastel": "furniturebits_texture_alt_B.png",  # meja pink muda, aksen lavender + krem (KEPUTUSAN F03)
    "abu": "furniturebits_texture_alt_C.png",
}
# Model yang boleh dipakai (Assets/gltf/<model>.gltf). Tambah di sini bila perlu model baru.
MODEL = {"desk", "desk_large", "chair_desk_A", "chair_desk_B", "monitor", "keyboard", "mouse",
         "mousepad_A", "mousepad_B", "mousepad_large_A", "mousepad_large_B", "mug_A", "mug_B", "cup",
         "cup_pencils", "cactus_small_A", "cactus_small_B", "cactus_medium_A", "cactus_medium_B",
         "gameconsole_handheld", "lamp_desk", "lamp_desk_headphones", "book_set", "book_single"}


def _barang(isi, label: str) -> dict:
    if not isinstance(isi, dict):
        raise ValueError(f"{label} wajib ada (objek dengan model, posisi, putar)")
    model = isi.get("model")
    if model not in MODEL:
        raise ValueError(f"{label}: model {model!r} tidak dikenal (lihat layout.MODEL)")
    posisi = isi.get("posisi")
    if not (isinstance(posisi, list) and len(posisi) == 3 and all(isinstance(v, (int, float)) for v in posisi)):
        raise ValueError(f"{label}: posisi harus 3 angka [x, y, z]")
    putar = isi.get("putar", 0)
    if not isinstance(putar, (int, float)):
        raise ValueError(f"{label}: putar harus angka (derajat)")
    return {"nama": isi.get("nama", model), "model": model, "posisi": [float(v) for v in posisi], "putar": float(putar)}


def baca_layout(data: dict) -> dict:
    """Layout tervalidasi + nama tekstur tema. ValueError dengan pesan jelas bila tidak valid."""
    tema = data.get("tema")
    if tema not in TEMA:
        raise ValueError(f"tema {tema!r} tidak dikenal; pilih salah satu: {', '.join(TEMA)}")
    nama_karakter = data.get("karakter")
    if nama_karakter not in KARAKTER:
        raise ValueError(f"karakter {nama_karakter!r} tidak dikenal; pilih salah satu: {', '.join(KARAKTER)}")
    meja = _barang(data.get("meja"), "meja")
    kursi = _barang(data.get("kursi"), "kursi")
    if kursi["putar"] != 0:
        raise ValueError("kursi: putar harus 0 (karakter duduk menghadap meja; posisi karakter tidak ikut diputar)")
    props = [_barang(p, f"props[{i}]") for i, p in enumerate(data.get("props", []))]
    nama = [meja["nama"], kursi["nama"], *(p["nama"] for p in props)]
    ganda = sorted({n for n in nama if nama.count(n) > 1})
    if ganda:
        raise ValueError(f"nama objek ganda: {', '.join(ganda)} (beri 'nama' berbeda)")
    kurang = [n for n in NAMA_WAJIB if n not in nama]
    if kurang:
        raise ValueError(f"nama wajib tidak ada di layout: {', '.join(kurang)} (dipakai kontrak glb dan pengukuran)")
    karakter = {"nama": nama_karakter, **KARAKTER[nama_karakter]}
    return {"tema": tema, "tekstur": TEMA[tema], "karakter": karakter, "meja": meja, "kursi": kursi, "props": props}


def masalah_ukur(tangan: float, tutup: dict[str, float]) -> list[str]:
    """Hasil ukur ekspor → daftar masalah (kosong = lulus)."""
    if not tutup:
        return ["layout tanpa monitor"]
    masalah = []
    if tangan > BATAS_TANGAN:
        masalah.append(f"tangan Mengetik tidak pas di keyboard ({tangan:.3f} > {BATAS_TANGAN}; geser keyboard/kursi di desk-layout.json)")
    masalah += [f"{m} tertutup kepala {v:.0f}% (> {BATAS_TUTUP:.0f}%)" for m, v in tutup.items() if v > BATAS_TUTUP]
    return masalah


def lapisan_atas(kotak: tuple) -> tuple:
    """Kotak 3D (x1, y1, z1, x2, y2, z2) → lapisan permukaan atasnya setebal TEBAL_PERMUKAAN."""
    return (*kotak[:2], kotak[5] - TEBAL_PERMUKAAN, *kotak[3:])


def hitung_tembus(titik, kotak: tuple, toleransi: float = TOLERANSI_TEMBUS) -> int:
    """Jumlah titik (x, y, z) yang masuk kotak 3D (x1, y1, z1, x2, y2, z2) lebih dalam dari toleransi."""
    bawah = [v + toleransi for v in kotak[:3]]
    atas = [v - toleransi for v in kotak[3:]]
    return sum(all(bawah[i] < t[i] < atas[i] for i in range(3)) for t in titik)


def masalah_tembus(hitung: dict[str, int]) -> list[str]:
    """Jumlah titik tembus per objek → daftar masalah (kosong = lulus)."""
    return [f"karakter menembus {o} ({n} titik)" for o, n in hitung.items() if n > 0]


def masalah_kursi(kursi: str, dalam: float) -> list[str]:
    """Kedalaman terbesar karakter di dalam mesh kursi → daftar masalah (kosong = lulus)."""
    if dalam <= BATAS_KURSI:
        return []
    return [f"karakter menembus {kursi} {dalam * 100:.0f} cm (> {BATAS_KURSI * 100:.0f} cm; geser karakter/kursi)"]


def persen_tertutup(penutup: tuple, sasaran: tuple) -> float:
    """Persen luas kotak 2D `sasaran` (x1, y1, x2, y2) yang tertutup kotak `penutup`."""
    lebar = max(0.0, min(penutup[2], sasaran[2]) - max(penutup[0], sasaran[0]))
    tinggi = max(0.0, min(penutup[3], sasaran[3]) - max(penutup[1], sasaran[1]))
    luas = (sasaran[2] - sasaran[0]) * (sasaran[3] - sasaran[1])
    return 100 * lebar * tinggi / luas if luas > 0 else 0.0
