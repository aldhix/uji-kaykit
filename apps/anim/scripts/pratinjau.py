"""Pratinjau F00: 6 karakter (tanpa aksesori, baju biru, pose Idle_A) + meja kerja, kamera 55°/45°."""
import json
import sys
import time
from pathlib import Path

from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import adegan, kamera  # noqa: E402

EKSTRAK, OUT = adegan.argumen()
ADV = EKSTRAK / "KayKit_Adventurers_2.0_FREE/Characters/gltf"
RIG = EKSTRAK / "KayKit_Character_Animations_1.1_SOURCE/Animations/gltf/Rig_Medium/Rig_Medium_General.glb"
FURN = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/gltf"

# Meja kerja pratinjau F00 (susunan lama, tidak diputar): kursi di +Y, layar monitor menghadap kursi.
# Urutan dari kursi: keyboard + mouse (tangan kanan pegawai = −X), lalu monitor.
MEJA = [("desk", (0, 0, 0), 0), ("monitor", (0, -0.3, 1.0), 180), ("keyboard", (0, 0.3, 1.0), 180),
        ("mouse", (-0.6, 0.3, 1.0), 180), ("chair_desk_A", (0, 1.2, 0), 0)]


def karakter(path: Path) -> None:
    adegan.adegan_kosong()
    objek = adegan.lepas_aksesori(adegan.impor(path))
    adegan.warnai_baju(objek)
    arm = next(o for o in objek if o.type == "ARMATURE")
    klip = adegan.muat_klip(RIG)
    adegan.pasang_aksi(arm, klip["Idle_A"], 10)
    adegan.siapkan_render()
    adegan.kamera_ortho(Vector((0, 0, 1.2)), 1024, 1280)
    adegan.render(OUT / "pratinjau" / f"{path.stem}.png")


def meja() -> None:
    import math
    adegan.adegan_kosong()
    for nama, pos, rot_z in MEJA:
        for o in adegan.impor(FURN / f"{nama}.gltf"):
            if o.parent is None:
                o.location = pos
                o.rotation_mode = "XYZ"  # impor glTF memakai quaternion; euler diabaikan tanpa ini
                o.rotation_euler.z = math.radians(rot_z)
    adegan.siapkan_render()
    target = (0, 0.3, 0.6)
    adegan.kamera_ortho(Vector(target), 2048, 2048)
    adegan.render(OUT / "pratinjau" / "meja.png")
    jx, jy = kamera.jangkar(target, (0, 0, 0), 2048, 2048)  # titik lantai di bawah pusat meja
    (OUT / "pratinjau" / "meja.json").write_text(json.dumps({"jangkar": {"x": round(jx, 4), "y": round(jy, 4)}}))


def lembar_kontak() -> None:
    """Gabung semua PNG pratinjau jadi satu (semua.png) untuk owner memilih karakter."""
    from PIL import Image  # Pillow dipasang di Python Blender (lihat README apps/anim)
    folder = OUT / "pratinjau"
    gambar = [Image.open(f).convert("RGBA") for f in sorted(folder.glob("*.png")) if f.name != "semua.png"]
    kanvas = Image.new("RGBA", (sum(g.width for g in gambar), max(g.height for g in gambar)), (235, 235, 235, 255))
    x = 0
    for g in gambar:
        kanvas.alpha_composite(g, (x, 0))
        x += g.width
    kanvas.save(folder / "semua.png")


t0 = time.time()
for p in sorted(ADV.glob("*.glb")):
    karakter(p)
meja()
lembar_kontak()
print(f"PRATINJAU selesai dalam {time.time() - t0:.1f} detik → {OUT / 'pratinjau'}")
