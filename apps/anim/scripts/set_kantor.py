"""Adegan kantor di Blender: meja pastel + kursi + Mage duduk (dipakai ekspor_glb.py, F04).

Asal: bagian adegan dari render sprite F01–F03 (gerbang.py, dihapus setelah pindah ke three.js).
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Euler

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import adegan  # noqa: E402

EKSTRAK, OUT = adegan.argumen()
ANIM = Path(__file__).resolve().parents[1]
MAGE = EKSTRAK / "KayKit_Adventurers_2.0_FREE/Characters/gltf/Mage.glb"
RIG = EKSTRAK / "KayKit_Character_Animations_1.1_SOURCE/Animations/gltf/Rig_Medium"
FURN = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/gltf"
# Tema tekstur pastel Furniture Bits Extra (owner, F03 2026-12-11): meja pink, kursi pucat.
TEKSTUR = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/textures/furniturebits_texture_alt_B.png"

# Kursi chair_desk_B (biru; A oranye, dilarang PRD). Satuan Blender = petak, pusat meja di 0,0, kursi di +Y.
# Dudukan kursi 0,57 > tinggi duduk klip → Mage diangkat.
KURSI_Y = 0.85
MAGE_DUDUK_Y = KURSI_Y + 0.05 - 0.397  # pinggul klip Sit_Chair_* bergeser 0,397 ke belakang dari akar
MAGE_ANGKAT_Z = 0.22
# Set diputar 180°: monitor menghadap −Y. Objek meja saja diputar 180° di tengahnya: sisi berlaci menghadap karakter (owner, F03).
PUTAR_SET = 180
MEJA = [("desk", (0, 0, 0), 180), ("monitor", (0, -0.3, 1.0), 180), ("keyboard", (0, 0.45, 1.0), 180),
        ("mouse", (-0.6, 0.45, 1.0), 180)]
KURSI = [("chair_desk_B", (0, KURSI_Y, 0), 0)]


class Set:
    """Satu adegan: akar `Akar` (diputar PUTAR_SET) berisi meja, kursi, dan Mage duduk."""

    def __init__(self):
        adegan.adegan_kosong()
        sc = bpy.context.scene
        self.akar = bpy.data.objects.new("Akar", None)
        sc.collection.objects.link(self.akar)
        perabot = []
        for nama_kol, daftar in (("Meja", MEJA), ("Kursi", KURSI)):
            kol = bpy.data.collections.new(nama_kol)
            sc.collection.children.link(kol)
            for nama, pos, rz in daftar:
                for o in adegan.impor(FURN / f"{nama}.gltf"):
                    for c in list(o.users_collection):
                        c.objects.unlink(o)
                    kol.objects.link(o)
                    perabot.append(o)
                    if o.parent is None:
                        o.location = pos
                        o.rotation_mode = "XYZ"  # impor glTF memakai quaternion; euler diabaikan tanpa ini
                        o.rotation_euler.z = math.radians(rz)
                        o.parent = self.akar
        if adegan.ganti_tekstur(perabot, TEKSTUR) == 0:
            print("PERINGATAN tekstur pastel tidak terpasang")
        self.mage = adegan.lepas_aksesori(adegan.impor(MAGE))
        adegan.warnai_baju(self.mage)
        self.arm = next(o for o in self.mage if o.type == "ARMATURE")
        self.arm.parent = self.akar
        self.arm.location = (0, MAGE_DUDUK_Y, MAGE_ANGKAT_Z)
        self.klip = adegan.muat_klip(RIG / "Rig_Medium_Simulation.glb")  # Sit_Chair_Idle
        self.akar.rotation_mode = "XYZ"
        self.akar.rotation_euler.z = math.radians(PUTAR_SET)


def pose_klip(s: Set, aksi, f: float) -> None:
    """Pasang pose klip di frame f lalu lepas aksinya agar pose bisa diubah."""
    adegan.pasang_aksi(s.arm, aksi, 1)
    bpy.context.scene.frame_set(int(f), subframe=f - int(f))
    s.arm.animation_data.action = None


def tambah_rotasi(s: Set, delta: dict) -> None:
    """Tambah rotasi (derajat XYZ per tulang) di atas pose sekarang."""
    for nama, (rx, ry, rz) in delta.items():
        pb = s.arm.pose.bones[nama]
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = pb.rotation_quaternion @ Euler(
            (math.radians(rx), math.radians(ry), math.radians(rz)), "XYZ").to_quaternion()
    bpy.context.view_layer.update()
