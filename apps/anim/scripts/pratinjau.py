"""Pratinjau F00: 6 karakter (tanpa aksesori, baju biru, pose Idle_A) + meja kerja, kamera 52°."""
import sys
import time
from pathlib import Path

from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import adegan  # noqa: E402

EKSTRAK, OUT = adegan.argumen()
ADV = EKSTRAK / "KayKit_Adventurers_2.0_FREE/Characters/gltf"
RIG = EKSTRAK / "KayKit_Character_Animations_1.1_SOURCE/SOURCE/Rig_Medium/Rig_Medium_General.blend"
FURN = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/gltf"

# Meja kerja: karakter duduk di belakang meja (+Y) menghadap kamera; layar monitor menghadap kursi.
MEJA = [("desk", (0, 0, 0), 0), ("monitor", (0, 0.35, 1.0), 180), ("keyboard", (0, -0.25, 1.0), 0),
        ("mouse", (0.65, -0.25, 1.0), 0), ("chair_desk_A", (0, 1.2, 0), 180)]


def karakter(path: Path) -> None:
    adegan.adegan_kosong()
    objek = adegan.lepas_aksesori(adegan.impor(path))
    adegan.warnai_baju(objek)
    arm = next(o for o in objek if o.type == "ARMATURE")
    adegan.pasang_aksi(arm, RIG, "Idle_A")
    adegan.siapkan_render()
    adegan.kamera_52(0, Vector((0, 0, 1.0)), 256, 256)
    adegan.render(OUT / "pratinjau" / f"{path.stem}.png")


def meja() -> None:
    import math
    adegan.adegan_kosong()
    for nama, pos, rot_z in MEJA:
        for o in adegan.impor(FURN / f"{nama}.gltf"):
            if o.parent is None:
                o.location = pos
                o.rotation_euler.z = math.radians(rot_z)
    adegan.siapkan_render()
    adegan.kamera_52(0, Vector((0, 0.3, 0.6)), 384, 384)
    adegan.render(OUT / "pratinjau" / "meja.png")


t0 = time.time()
for p in sorted(ADV.glob("*.glb")):
    karakter(p)
meja()
print(f"PRATINJAU selesai dalam {time.time() - t0:.1f} detik → {OUT / 'pratinjau'}")
