"""Adegan kantor di Blender: meja + props (data/desk-layout.json) + kursi + karakter duduk (dipakai ekspor_glb.py).

Asal: bagian adegan dari render sprite F01–F03 (gerbang.py, dihapus setelah pindah ke three.js).
"""
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Euler

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import adegan, glb, layout  # noqa: E402

EKSTRAK, OUT = adegan.argumen()
ANIM = Path(__file__).resolve().parents[1]
KARAKTER = EKSTRAK / "KayKit_Adventurers_2.0_FREE/Characters/gltf"  # file dari layout.KARAKTER
RIG = EKSTRAK / "KayKit_Character_Animations_1.1_SOURCE/Animations/gltf/Rig_Medium"
FURN = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/gltf"
TEKSTUR = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/textures"
LAYOUT = ANIM / "data" / "desk-layout.json"  # posisi meja, kursi, props + tema (satu sumber, F10)

# Karakter duduk di kursi layout. Dudukan kursi 0,57 > tinggi duduk klip → karakter diangkat (rig sama untuk semua).
GESER_PINGGUL = 0.05 - 0.397  # pinggul klip Sit_Chair_* bergeser 0,397 ke belakang dari akar
ANGKAT_Z = 0.22
# Set diputar 180° (kamera belakang = F03/F04): monitor menghadap kamera.
PUTAR_SET = 180


class Set:
    """Satu adegan: akar `Akar` (diputar PUTAR_SET) berisi meja, kursi, dan karakter duduk."""

    def __init__(self):
        self.layout = layout.baca_layout(json.loads(LAYOUT.read_text()))
        adegan.adegan_kosong()
        sc = bpy.context.scene
        self.akar = bpy.data.objects.new("Akar", None)
        sc.collection.objects.link(self.akar)
        lay = self.layout
        kol = bpy.data.collections.new("Perabot")
        sc.collection.children.link(kol)
        perabot = []
        self.objek = {}  # nama layout → objek akar barang itu
        for b in (lay["meja"], lay["kursi"], *lay["props"]):
            for o in adegan.impor(FURN / f"{b['model']}.gltf"):
                for c in list(o.users_collection):
                    c.objects.unlink(o)
                kol.objects.link(o)
                perabot.append(o)
                if o.parent is None:
                    o.name = b["nama"]
                    o.location = b["posisi"]
                    o.rotation_mode = "XYZ"  # impor glTF memakai quaternion; euler diabaikan tanpa ini
                    o.rotation_euler.z = math.radians(b["putar"])
                    o.parent = self.akar
                    self.objek[b["nama"]] = o
        if lay["tema"] != "bawaan" and adegan.ganti_tekstur(perabot, TEKSTUR / lay["tekstur"]) == 0:
            raise SystemExit(f"tekstur tema {lay['tema']} ({lay['tekstur']}) tidak terpasang")
        self.karakter = impor_karakter(lay["karakter"])
        self.arm = next(o for o in self.karakter if o.type == "ARMATURE")
        self.arm.parent = self.akar
        kx, ky, kz = lay["kursi"]["posisi"]
        self.arm.location = (kx, ky + GESER_PINGGUL, kz + ANGKAT_Z)
        self.klip = adegan.muat_klip(RIG / "Rig_Medium_Simulation.glb")  # Sit_Chair_Idle
        self.akar.rotation_mode = "XYZ"
        self.akar.rotation_euler.z = math.radians(PUTAR_SET)


def impor_karakter(k: dict) -> list:
    """Impor karakter layout, buang bagiannya, cat baju (bila ada), mesh diberi nama Karakter_* (kontrak glb)."""
    objek = adegan.lepas_aksesori(adegan.impor(KARAKTER / k["file"]), k["buang"])
    if k["baju"]:
        adegan.warnai_baju(objek, k["baju"])
    awalan = Path(k["file"]).stem + "_"  # Knight_Body → Karakter_Body
    for o in objek:
        if o.type == "MESH" and o.name.startswith(awalan):
            o.name = glb.AWALAN_KARAKTER + o.name[len(awalan):]
    if not any(o.name == glb.AWALAN_KARAKTER + "Body" for o in objek):
        raise SystemExit(f"karakter {k['nama']}: mesh {awalan}Body tidak ditemukan")
    return objek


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
