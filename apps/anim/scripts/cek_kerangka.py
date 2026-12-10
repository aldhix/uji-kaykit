"""Cek: kerangka karakter Adventurers vs rig Character Animations (Rig_Medium). Jalan di Blender."""
import sys
from pathlib import Path

import bpy

EKSTRAK = Path(sys.argv[sys.argv.index("--") + 1])
KARAKTER = sorted((EKSTRAK / "KayKit_Adventurers_2.0_FREE/Characters/gltf").glob("*.glb"))
RIG_DIR = EKSTRAK / "KayKit_Character_Animations_1.1_SOURCE/SOURCE/Rig_Medium"


def tulang_rig_animasi():
    aksi = []
    for blend in sorted(RIG_DIR.glob("*.blend")):
        with bpy.data.libraries.load(str(blend)) as (src, dst):
            dst.objects = src.objects if blend.stem.endswith("General") else []
            nama = list(src.actions)
        aksi.append(f"{blend.stem.removeprefix('Rig_Medium_')}: {', '.join(nama)}")
        if blend.stem.endswith("General"):
            arm = next(o for o in dst.objects if o and o.type == "ARMATURE")
            tulang = {b.name for b in arm.data.bones}
    return tulang, aksi


def tulang_karakter(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(path))
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    mesh = sorted(o.name for o in bpy.data.objects if o.type == "MESH")
    return {b.name for b in arm.data.bones}, mesh


rig, aksi = tulang_rig_animasi()
print(f"Rig_Medium: {len(rig)} tulang")
print("Klip:\n  " + "\n  ".join(aksi))
for k in KARAKTER:
    t, mesh = tulang_karakter(k)
    hilang = sorted(t - rig)
    status = "COCOK (semua tulang ada di rig)" if not hilang else f"BEDA, tidak ada di rig: {hilang[:8]}"
    print(f"{k.stem}: {len(t)} tulang → {status}; mesh: {', '.join(mesh)}")
