"""Ukur adegan saat ekspor (F10): tangan Mengetik pas di keyboard, kepala tidak menutupi monitor dari kamera belakang."""
import math

import bpy
from mathutils import Euler, Vector

from scripts import kamera, layout

TEPI_KEYBOARD = 0.15  # tangan boleh sedikit di luar tepi keyboard (alas mouse)


def _kamera_belakang() -> tuple[Vector, Vector]:
    """Sumbu kanan dan atas kamera ortografis bawaan web (sama dengan kamera Blender F03, set diputar 180°)."""
    rot = Euler([math.radians(d) for d in kamera.rotasi_kamera_derajat()], "XYZ").to_matrix()
    return rot @ Vector((1, 0, 0)), rot @ Vector((0, 1, 0))


def _kotak_layar(titik: list[Vector]) -> tuple:
    kanan, atas = _kamera_belakang()
    xs = [t.dot(kanan) for t in titik]
    ys = [t.dot(atas) for t in titik]
    return min(xs), min(ys), max(xs), max(ys)


def _sudut_dunia(o) -> list[Vector]:
    """Titik dunia semua mesh di bawah objek o (perabot statis)."""
    hasil = []
    for m in [o, *o.children_recursive]:
        if m.type == "MESH":
            hasil += [m.matrix_world @ Vector(c) for c in m.bound_box]
    return hasil


def _titik_kepala(s) -> list[Vector]:
    """Titik kepala Mage (mesh berkulit, sudah dievaluasi pose sekarang)."""
    dg = bpy.context.evaluated_depsgraph_get()
    hasil = []
    for o in s.mage:
        if o.type == "MESH" and "Head" in o.name:
            ev = o.evaluated_get(dg)
            me = ev.to_mesh()
            hasil += [ev.matrix_world @ v.co for v in me.vertices]
            ev.to_mesh_clear()
    if not hasil:
        raise SystemExit("EKSPOR GAGAL: mesh kepala Mage (nama berisi 'Head') tidak ditemukan")
    return hasil


def _frame_aksi(s, aksi, n: int = 8):
    """n+1 frame merata termasuk frame akhir (puncak gerakan tidak terlewat)."""
    s.arm.animation_data.action = aksi
    if s.arm.animation_data.action_suitable_slots:
        s.arm.animation_data.action_slot = s.arm.animation_data.action_suitable_slots[0]
    a, b = aksi.frame_range
    for i in range(n + 1):
        f = a + (b - a) * i / n
        bpy.context.scene.frame_set(int(f), subframe=f - int(f))
        yield


def ukur_tangan(s, aksi_mengetik) -> float:
    """Jarak tegak terjauh ujung tangan (hand.l/.r tail) ke permukaan keyboard selama Mengetik; ∞ bila di luar keyboard."""
    titik = _sudut_dunia(s.objek["keyboard"])
    x1, x2 = min(t.x for t in titik) - TEPI_KEYBOARD, max(t.x for t in titik) + TEPI_KEYBOARD
    y1, y2 = min(t.y for t in titik) - TEPI_KEYBOARD, max(t.y for t in titik) + TEPI_KEYBOARD
    atas = max(t.z for t in titik)
    terjauh = 0.0
    for _ in _frame_aksi(s, aksi_mengetik):
        for nama in ("hand.l", "hand.r"):
            ujung = s.arm.matrix_world @ s.arm.pose.bones[nama].tail
            if not (x1 <= ujung.x <= x2 and y1 <= ujung.y <= y2):
                print(f"UKUR tangan {nama} di luar keyboard: {tuple(round(v, 2) for v in ujung)}")
                return math.inf
            terjauh = max(terjauh, abs(ujung.z - atas))
    return terjauh


def ukur_tutup(s, aksi: list, monitor: list[str]) -> dict[str, float]:
    """Persen terbesar tiap monitor tertutup kotak kepala (kamera belakang) di semua gerakan."""
    hasil = {m: 0.0 for m in monitor}
    kotak_monitor = {m: _kotak_layar(_sudut_dunia(s.objek[m])) for m in monitor}
    for a in aksi:
        for _ in _frame_aksi(s, a):
            kepala = _kotak_layar(_titik_kepala(s))
            for m in monitor:
                hasil[m] = max(hasil[m], layout.persen_tertutup(kepala, kotak_monitor[m]))
    return hasil
