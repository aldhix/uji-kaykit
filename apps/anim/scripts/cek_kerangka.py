"""Cek: kerangka karakter Adventurers vs rig klip yang dipakai (.glb Character Animations, Rig_Medium)."""
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import adegan  # noqa: E402

EKSTRAK, _ = adegan.argumen()
KARAKTER = sorted((EKSTRAK / "KayKit_Adventurers_2.0_FREE/Characters/gltf").glob("*.glb"))
KLIP = EKSTRAK / "KayKit_Character_Animations_1.1_SOURCE/Animations/gltf/Rig_Medium"


def tulang_dan_aksi(glb: Path) -> tuple[set, list, list]:
    adegan.adegan_kosong()
    objek = adegan.impor(glb)
    arm = next(o for o in objek if o.type == "ARMATURE")
    mesh = sorted(o.name for o in objek if o.type == "MESH")
    return {b.name for b in arm.data.bones}, sorted(a.name for a in bpy.data.actions), mesh


rig, _, _ = tulang_dan_aksi(KLIP / "Rig_Medium_General.glb")
print(f"Rig_Medium (.glb klip): {len(rig)} tulang")
print("Klip:")
for glb in sorted(KLIP.glob("*.glb")):
    _, aksi, _ = tulang_dan_aksi(glb)
    print(f"  {glb.stem.removeprefix('Rig_Medium_')}: {', '.join(aksi)}")
for k in KARAKTER:
    t, _, mesh = tulang_dan_aksi(k)
    hilang, lebih = sorted(t - rig), sorted(rig - t)
    status = "COCOK (tulang sama persis)" if not (hilang or lebih) else f"BEDA, tidak ada di rig: {hilang[:8]}; hanya di rig: {lebih[:8]}"
    print(f"{k.stem}: {len(t)} tulang → {status}; mesh: {', '.join(mesh)}")
