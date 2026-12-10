"""Ukur adegan saat ekspor: tangan Mengetik pas di keyboard, kepala tidak menutupi monitor dari kamera belakang (F10),
karakter tidak menembus monitor/permukaan meja (F11)."""
import math

import bpy
from mathutils import Euler, Vector
from mathutils.bvhtree import BVHTree

from scripts import kamera, layout

TEPI_KEYBOARD = 0.15  # tangan boleh sedikit di luar tepi keyboard (alas mouse)
KEPALA = ("Head", "Helmet")  # mesh kepala + helm/pelindung wajah (penutup monitor)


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


def _kotak_3d(titik: list[Vector]) -> tuple:
    return (min(t.x for t in titik), min(t.y for t in titik), min(t.z for t in titik),
            max(t.x for t in titik), max(t.y for t in titik), max(t.z for t in titik))


def _titik_karakter(s, kata: tuple = ()) -> list[Vector]:
    """Titik mesh karakter berkulit (pose sekarang); `kata` = hanya mesh yang namanya berisi salah satunya."""
    dg = bpy.context.evaluated_depsgraph_get()
    hasil = []
    for o in s.karakter:
        if o.type == "MESH" and (not kata or any(k in o.name for k in kata)):
            ev = o.evaluated_get(dg)
            me = ev.to_mesh()
            hasil += [ev.matrix_world @ v.co for v in me.vertices]
            ev.to_mesh_clear()
    if not hasil:
        raise SystemExit(f"EKSPOR GAGAL: mesh karakter {', '.join(kata) or '(semua)'} tidak ditemukan")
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
            kepala = _kotak_layar(_titik_karakter(s, KEPALA))
            for m in monitor:
                hasil[m] = max(hasil[m], layout.persen_tertutup(kepala, kotak_monitor[m]))
    return hasil


def _pohon_mesh(o) -> BVHTree:
    """Permukaan dunia semua mesh di bawah objek o (perabot statis), untuk cek titik di dalam mesh."""
    titik, sisi = [], []
    for m in [o, *o.children_recursive]:
        if m.type == "MESH":
            awal = len(titik)
            titik += [m.matrix_world @ v.co for v in m.data.vertices]
            sisi += [[awal + i for i in p.vertices] for p in m.data.polygons]
    return BVHTree.FromPolygons(titik, sisi)


def _kedalaman(pohon: BVHTree, titik: list[Vector]) -> float:
    """Jarak terbesar titik di dalam mesh (di balik permukaan terdekat) ke permukaan itu; 0 bila semua di luar."""
    dalam = 0.0
    for t in titik:
        co, normal, _, jarak = pohon.find_nearest(t)
        if co is not None and (co - t).dot(normal) > 0:
            dalam = max(dalam, jarak)
    return dalam


def ukur_tembus(s, aksi: list, monitor: list[str]) -> tuple[dict[str, int], float]:
    """Di semua gerakan: jumlah titik karakter terbanyak di dalam kotak tiap monitor dan lapisan permukaan meja,
    + kedalaman terbesar di dalam mesh kursi (dudukan + sandaran miring; kotak kursi terlalu longgar)."""
    bpy.context.view_layer.update()  # matriks dunia perabot terbaru sebelum kotak/permukaan diambil
    meja, kursi = s.layout["meja"]["nama"], s.layout["kursi"]["nama"]
    kotak = {m: _kotak_3d(_sudut_dunia(s.objek[m])) for m in monitor}
    kotak[meja] = layout.lapisan_atas(_kotak_3d(_sudut_dunia(s.objek[meja])))
    pohon_kursi = _pohon_mesh(s.objek[kursi])
    hasil = {o: 0 for o in kotak}
    dalam_kursi = 0.0
    for a in aksi:
        for _ in _frame_aksi(s, a):
            titik = _titik_karakter(s)
            for o, k in kotak.items():
                hasil[o] = max(hasil[o], layout.hitung_tembus([tuple(t) for t in titik], k))
            dalam_kursi = max(dalam_kursi, _kedalaman(pohon_kursi, titik))
    return hasil, dalam_kursi
