"""Susun atlas.json + tata letak meja kerja (fungsi murni, tanpa bpy). Format = Kontrak data plan F03."""
import copy

from scripts import kamera

# Kursi chair_desk_B (biru; A oranye, dilarang PRD). Tata letak meja kerja dalam set (satuan Blender = petak, pusat meja di 0,0).
# Set diputar 180° (DERAJAT_ARAH): monitor menghadap kamera, kursi di depan meja, Mage membelakangi kamera.
# Dudukan kursi 0,57 > tinggi duduk klip → Mage diangkat.
KURSI_Y = 0.85
MAGE_DUDUK_Y = KURSI_Y + 0.05 - 0.397  # pinggul klip Sit_Chair_* bergeser 0,397 ke belakang dari akar
MAGE_ANGKAT_Z = 0.22

LEBAR_SHEET_MAX = 8192  # desktop saja (KEPUTUSAN); tekstur WebGL laptop umumnya ≥ 8192
BINGKAI_MAGE = (1024, 1536)  # Mage duduk + kursi, 512 px per petak (4×)
BINGKAI_MEJA = (2048, 1792)  # meja + monitor + keyboard + mouse

# Gerakan di meja saja (KEPUTUSAN: jalan dan transisi duduk dihapus; Mage mulai sudah duduk).
GERAKAN = ["diam", "mengetik", "berpikir", "angkat_tangan", "selebrasi"]
# Putaran set (derajat Z). Satu arah (F03): 180° = monitor ke kamera, Mage membelakangi kamera.
DERAJAT_ARAH = {"depan": 180}


def arah_gerakan(gerakan: str) -> list[str]:
    """Arah yang dirender: satu arah untuk semua gerakan."""
    return list(DERAJAT_ARAH)


def menyentuh_tepi(kotak: tuple | None, w: int, h: int) -> bool:
    """Kotak isi gambar (x1, y1, x2, y2; Pillow getbbox) menyentuh tepi bingkai = gambar terpotong."""
    if kotak is None:
        return False
    x1, y1, x2, y2 = kotak
    return x1 <= 0 or y1 <= 0 or x2 >= w or y2 >= h


def kotak_frame(jumlah: int, w: int, h: int) -> list[tuple[int, int]]:
    return [(i * w, 0) for i in range(jumlah)]


def entri_arah(gerakan: str, arah: str, frame: int, jangkar: tuple[float, float]) -> dict:
    return {"gambar": f"{gerakan}_{arah}.png", "frame": frame,
            "jangkar": {"x": round(jangkar[0], 4), "y": round(jangkar[1], 4)}}


def gabung(lama: dict | None, gerakan: str, isi: dict) -> dict:
    """Atlas baru = atlas lama dengan satu gerakan ditimpa (render ulang satu gerakan saja)."""
    baru = copy.deepcopy(lama) if lama else {"px_per_petak": kamera.LEBAR_PETAK_PX, "gerakan": {}}
    baru["gerakan"] = {g: v for g, v in baru["gerakan"].items() if g in GERAKAN}  # buang gerakan yang sudah dihapus
    baru["px_per_petak"] = kamera.LEBAR_PETAK_PX  # resolusi berubah (F03) → semua gerakan dirender ulang
    baru["gerakan"][gerakan] = isi
    return baru


# Matte selisih: Workbench tidak mendukung holdout, jadi sprite Mage = piksel render penuh (Mage + perabot)
# yang berbeda dari render perabot saja. Bagian Mage yang tertutup kursi/meja otomatis terbuang.
AMBANG_BEDA = 6  # selisih kanal maksimum (0–255) yang masih dianggap sama (derau anti-alias)


def beda(penuh: tuple, latar: tuple) -> bool:
    """Piksel RGBA render penuh dipakai di sprite Mage bila salah satu kanal berbeda > AMBANG_BEDA."""
    return max(abs(a - b) for a, b in zip(penuh, latar)) > AMBANG_BEDA


# Tema tekstur alternatif Furniture Bits Extra (Assets/textures/), dibandingkan di galeri.
TEMA = {"cerah": "furniturebits_texture_alt_A.png", "pastel": "furniturebits_texture_alt_B.png"}
TEMA_PILIHAN = "pastel"  # pilihan owner (F03, 2026-12-11): meja pink, kursi pucat
