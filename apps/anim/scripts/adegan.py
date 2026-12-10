"""Bantuan Blender (bpy): muat karakter/perabot, kamera ortografis 55°/45°, render PNG transparan."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Euler, Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import kamera, layout  # noqa: E402

BIRU_MANAJER = layout.KARAKTER["mage"]["baju"]  # satu sumber: layout.KARAKTER
AKSESORI = ("Cape", "Hat", "Helmet", "Quiver", "BearHat", "Mask", "Icosphere")


def argumen() -> tuple[Path, Path]:
    a = sys.argv[sys.argv.index("--") + 1:]
    return Path(a[0]), Path(a[1])


def adegan_kosong() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def impor(path: Path) -> list:
    sebelum = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    return [o for o in bpy.data.objects if o not in sebelum]


def hex_ke_rgba(h: str) -> tuple[float, float, float, float]:
    def lin(c: float) -> float:  # sRGB → linear
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1.0,)


def lepas_aksesori(objek: list, buang: tuple = AKSESORI) -> list:
    """Hapus mesh yang namanya berisi salah satu kata `buang`; sisanya dikembalikan."""
    sisa = []
    for o in objek:
        if o.type == "MESH" and any(k in o.name for k in buang):
            bpy.data.objects.remove(o)
        else:
            sisa.append(o)
    return sisa


def warnai_baju(objek: list, hex_warna: str = BIRU_MANAJER) -> None:
    mat = bpy.data.materials.new("Baju")
    mat.diffuse_color = hex_ke_rgba(hex_warna)
    mat.use_nodes = True
    mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = mat.diffuse_color
    for o in objek:
        if o.type == "MESH" and o.name.endswith("_Body"):
            o.data.materials.clear()
            o.data.materials.append(mat)


def ganti_tekstur(objek: list, gambar: Path) -> int:
    """Ganti tekstur gambar di material objek (tekstur glTF tertanam, jadi node diganti, bukan path file)."""
    baru = bpy.data.images.load(str(gambar), check_existing=True)
    jumlah = 0
    for o in objek:
        for sl in o.material_slots:
            if sl.material and sl.material.use_nodes:
                for n in sl.material.node_tree.nodes:
                    if n.type == "TEX_IMAGE" and n.image and n.image != baru:
                        n.image = baru
                        jumlah += 1
    return jumlah


def muat_klip(glb_animasi: Path) -> dict:
    """Impor klip dari .glb Character Animations (sudah dipanggang ke 23 tulang), buang objek rig-nya.

    Klip di .blend SOURCE digerakkan tulang kontrol IK dengan pose dasar berbeda → tidak dipakai langsung.
    """
    sebelum = set(bpy.data.actions)
    for o in impor(glb_animasi):
        bpy.data.objects.remove(o)
    return {a.name: a for a in bpy.data.actions if a not in sebelum}


def pasang_aksi(armature, aksi, frame: int = 1) -> None:
    armature.animation_data_create()
    armature.animation_data.action = aksi
    if armature.animation_data.action_suitable_slots:
        armature.animation_data.action_slot = armature.animation_data.action_suitable_slots[0]
    bpy.context.scene.frame_set(frame)


def kamera_ortho(target: Vector, lebar_px: int, tinggi_px: int) -> None:
    """Kamera ortografis X 55° / Z 45° (kamera.py) mengarah ke target; 1 petak = kamera.LEBAR_PETAK_PX."""
    sc = bpy.context.scene
    cam = bpy.data.objects.new("Kamera", bpy.data.cameras.new("Kamera"))
    sc.collection.objects.link(cam)
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = kamera.ortho_scale(lebar_px, tinggi_px, kamera.LEBAR_PETAK_PX)
    rot = Euler([math.radians(d) for d in kamera.rotasi_kamera_derajat()], "XYZ")
    cam.rotation_euler = rot
    arah = Vector((0, 0, -1))
    arah.rotate(rot)
    cam.location = target - arah * 20
    cam.data.clip_end = 100
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = lebar_px, tinggi_px


def titik_di_gambar(titik: Vector) -> tuple[float, float]:
    """Posisi titik dunia di gambar kamera aktif, pecahan 0–1 dari kiri-atas (sama dengan jangkar PixiJS)."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    co = world_to_camera_view(sc, sc.camera, titik)
    return co.x, 1 - co.y


def siapkan_render() -> None:
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sh = sc.display.shading
    sh.light = "STUDIO"
    sh.color_type = "TEXTURE"
    sh.show_object_outline = True
    sh.object_outline_color = (0.1, 0.1, 0.15)
    sc.view_settings.view_transform = "Standard"


def render(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
