"""Fungsi murni kamera dan proyeksi (tanpa bpy).

Kamera ortografis: rotasi X 55° (35° dari lantai), putaran Z 45° (F03). Rumus sama dengan
apps/web/src/kantor/proyeksi.ts (sumber utama untuk inc-vibe):
layarX = (x − y)·L·cos45°, layarY = (x + y)·L·sin45°·sin35° − z·L·cos35°.
Petak: x = +X Blender, y = −Y Blender (ke arah kamera), z naik. 1 petak = 1 satuan Blender.
"""
import math

ROTASI_X_DERAJAT = 55   # 0° = menghadap ke bawah; 55° = 35° dari lantai
ROTASI_Z_DERAJAT = 45
LEBAR_PETAK_PX = 512    # resolusi sprite 4× (desktop: tajam sampai zoom 2×)
SATUAN_PER_PETAK = 1.0

_COS_Z = math.cos(math.radians(ROTASI_Z_DERAJAT))
_SIN_Z = math.sin(math.radians(ROTASI_Z_DERAJAT))
_SIN_LANTAI = math.sin(math.radians(90 - ROTASI_X_DERAJAT))
_COS_LANTAI = math.cos(math.radians(90 - ROTASI_X_DERAJAT))


def ke_layar(x: float, y: float, z: float, lebar_px: float) -> tuple[float, float]:
    return (x - y) * lebar_px * _COS_Z, (x + y) * lebar_px * _SIN_Z * _SIN_LANTAI - z * lebar_px * _COS_LANTAI


def rotasi_kamera_derajat() -> tuple[float, float, float]:
    """Rotasi Euler XYZ kamera Blender (derajat)."""
    return ROTASI_X_DERAJAT, 0, ROTASI_Z_DERAJAT


def ortho_scale(lebar_px: int, tinggi_px: int, lebar_petak_px: float) -> float:
    """Lebar pandang kamera ortografis (satuan Blender, sisi terpanjang) agar 1 petak = lebar_petak_px."""
    return max(lebar_px, tinggi_px) / lebar_petak_px * SATUAN_PER_PETAK


def blender_ke_petak(bx: float, by: float, bz: float) -> tuple[float, float, float]:
    """Koordinat Blender → petak (x kanan-bawah layar, y kiri-bawah layar = ke arah kamera, z naik)."""
    return bx / SATUAN_PER_PETAK, -by / SATUAN_PER_PETAK, bz / SATUAN_PER_PETAK


def jangkar(target_bl: tuple, titik_bl: tuple, lebar_px: int, tinggi_px: int) -> tuple[float, float]:
    """Posisi titik_bl (Blender) di gambar yang kameranya mengarah ke target_bl, pecahan 0–1 (anchor PixiJS)."""
    tx, ty = ke_layar(*blender_ke_petak(*target_bl), LEBAR_PETAK_PX)
    px, py = ke_layar(*blender_ke_petak(*titik_bl), LEBAR_PETAK_PX)
    return (lebar_px / 2 + px - tx) / lebar_px, (tinggi_px / 2 + py - ty) / tinggi_px
