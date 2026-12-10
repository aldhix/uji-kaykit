"""Susun atlas.json + tata letak meja kerja (fungsi murni, tanpa bpy). Format = Kontrak data plan F01."""
import copy
import math

from scripts import kamera

# Kursi chair_desk_B (biru; A oranye, dilarang PRD). Tata letak meja kerja (satuan Blender = petak, pusat meja di 0,0; +Y menjauhi kamera).
# Kursi di belakang meja, Mage duduk menghadap kamera. Dudukan kursi 0,57 > tinggi duduk klip → Mage diangkat.
KURSI_Y = 0.85
MAGE_DUDUK_Y = KURSI_Y + 0.05 - 0.397  # pinggul klip Sit_Chair_* bergeser 0,397 ke belakang dari akar
MAGE_ANGKAT_Z = 0.22

LEBAR_SHEET_MAX = 4096  # batas tekstur WebGL umum di HP

GERAKAN = ["jalan", "duduk", "mengetik", "diam", "berpikir", "angkat_tangan", "selebrasi"]
# Putaran set (derajat Z). Mage menghadap kamera di 0; samping = hadap kanan layar (kiri = cermin di web).
DERAJAT_ARAH = {"depan": 0, "serong": 40, "belakang": 180, "samping": 90}


def arah_gerakan(gerakan: str) -> list[str]:
    """Arah yang dirender: jalan 4 arah, gerakan duduk hanya depan + serong."""
    return list(DERAJAT_ARAH) if gerakan == "jalan" else ["depan", "serong"]


def kotak_frame(jumlah: int, w: int, h: int) -> list[tuple[int, int]]:
    return [(i * w, 0) for i in range(jumlah)]


def entri_arah(gerakan: str, arah: str, frame: int, jangkar: tuple[float, float]) -> dict:
    return {"gambar": f"{gerakan}_{arah}.png", "frame": frame,
            "jangkar": {"x": round(jangkar[0], 4), "y": round(jangkar[1], 4)}}


def gabung(lama: dict | None, gerakan: str, isi: dict) -> dict:
    """Atlas baru = atlas lama dengan satu gerakan ditimpa (render ulang satu gerakan saja)."""
    baru = copy.deepcopy(lama) if lama else {"px_per_petak": kamera.LEBAR_PETAK_PX, "gerakan": {}}
    baru["gerakan"][gerakan] = isi
    return baru


def titik_duduk(azimuth: float) -> tuple[float, float]:
    """Posisi akar Mage saat duduk, dalam petak relatif pusat meja, setelah set diputar azimuth derajat."""
    r = math.radians(azimuth)
    bx, by = -MAGE_DUDUK_Y * math.sin(r), MAGE_DUDUK_Y * math.cos(r)
    x, y, _ = kamera.blender_ke_petak(bx, by, 0)
    return x, y
