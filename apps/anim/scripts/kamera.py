"""Fungsi murni kamera dan proyeksi (tanpa bpy).

Rumus proyeksi sama dengan apps/web/src/kantor/proyeksi.ts (sumber utama untuk inc-vibe):
layarX = x*L, layarY = y*L*sin(52°) − z*L*cos(52°). 1 petak = 1 satuan Blender
(meja KayKit 3 × 1,5 petak; karakter ±2 satuan tinggi ≈ 160 px di layar).
"""
import math

SUDUT_KAMERA_DERAJAT = 52
LEBAR_PETAK_PX = 128
SATUAN_PER_PETAK = 1.0


def tinggi_petak(lebar_px: float) -> float:
    return lebar_px * math.sin(math.radians(SUDUT_KAMERA_DERAJAT))


def ke_layar(x: float, y: float, z: float, lebar_px: float) -> tuple[float, float]:
    a = math.radians(SUDUT_KAMERA_DERAJAT)
    return x * lebar_px, y * lebar_px * math.sin(a) - z * lebar_px * math.cos(a)


def rotasi_kamera_derajat(azimuth: float = 0) -> tuple[float, float, float]:
    """Rotasi Euler XYZ kamera Blender (derajat). Rotasi X 0° = menghadap ke bawah."""
    return 90 - SUDUT_KAMERA_DERAJAT, 0, azimuth


def ortho_scale(lebar_frame_px: int, lebar_petak_px: float) -> float:
    """Lebar pandang kamera ortografis (satuan Blender) agar 1 petak = lebar_petak_px."""
    return lebar_frame_px / lebar_petak_px * SATUAN_PER_PETAK


def blender_ke_petak(bx: float, by: float, bz: float) -> tuple[float, float, float]:
    """Koordinat Blender → petak (x kanan, y ke arah kamera, z naik)."""
    return bx / SATUAN_PER_PETAK, -by / SATUAN_PER_PETAK, bz / SATUAN_PER_PETAK


def jangkar(target_bl: tuple, titik_bl: tuple, lebar_px: int, tinggi_px: int) -> tuple[float, float]:
    """Posisi titik_bl (Blender) di gambar yang kameranya mengarah ke target_bl, dalam pecahan 0–1 (anchor PixiJS).

    Hanya untuk azimuth 0°. Dipakai untuk titik kaki/lantai agar sprite tidak melayang.
    """
    tx, ty = ke_layar(*blender_ke_petak(*target_bl), LEBAR_PETAK_PX)
    px, py = ke_layar(*blender_ke_petak(*titik_bl), LEBAR_PETAK_PX)
    return (lebar_px / 2 + px - tx) / lebar_px, (tinggi_px / 2 + py - ty) / tinggi_px
