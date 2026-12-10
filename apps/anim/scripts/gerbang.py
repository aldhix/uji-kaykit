"""Render Mage: 5 gerakan di meja (kamera 55°/45°, 4×), + meja/kursi, sheet + atlas + GIF (F01–F03).

Pemakaian: apps/anim/run.sh gerbang [diam|mengetik|berpikir|angkat_tangan|selebrasi ...]  (tanpa argumen = semua)
Pose buatan sendiri: anim/<gerakan>.json di atas Sit_Chair_Idle.
"""
import functools
import json
import math
import sys
import time
from pathlib import Path

import bpy
from mathutils import Euler, Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import adegan, atlas, kamera, pose  # noqa: E402

EKSTRAK, OUT = adegan.argumen()
ANIM = Path(__file__).resolve().parents[1]
GERAKAN = [g for g in sys.argv[sys.argv.index("--") + 3:]] or atlas.GERAKAN
MAGE = EKSTRAK / "KayKit_Adventurers_2.0_FREE/Characters/gltf/Mage.glb"
RIG = EKSTRAK / "KayKit_Character_Animations_1.1_SOURCE/Animations/gltf/Rig_Medium"
FURN = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/gltf"
TEKSTUR = EKSTRAK / "KayKit_Furniture_Bits_1.0_EXTRA/Assets/textures" / atlas.TEMA[atlas.TEMA_PILIHAN]
SPRITES = OUT / "sprites"
ARAH = atlas.DERAJAT_ARAH
N_FRAME = 8
FPS_BLENDER = 24
# Meja kerja dalam set (kursi di +Y, layar monitor menghadap kursi). Set diputar 180° (atlas.DERAJAT_ARAH).
# Objek meja saja diputar 180° di tengahnya: sisi berlaci menghadap karakter dan kamera (owner, F03).
MEJA = [("desk", (0, 0, 0), 180), ("monitor", (0, -0.3, 1.0), 180), ("keyboard", (0, 0.45, 1.0), 180),
        ("mouse", (-0.6, 0.45, 1.0), 180)]
KURSI = [("chair_desk_B", (0, atlas.KURSI_Y, 0), 0)]
# Pusat bingkai (koordinat dunia Blender, setelah set diputar). Jangkar semua sprite = lantai di pusat meja (0, 0, 0).
TARGET_MEJA = (0, 0, 0.62)
TARGET_DUDUK = (0, -0.62, 1.15)   # Mage duduk + kursi
LANTAI = (0, 0, 0)


class Set:
    """Satu adegan: akar (diputar per arah) berisi meja, kursi, dan Mage."""

    def __init__(self):
        adegan.adegan_kosong()
        sc = bpy.context.scene
        self.akar = bpy.data.objects.new("Akar", None)
        sc.collection.objects.link(self.akar)
        self.koleksi = {}
        for nama_kol, daftar in (("Meja", MEJA), ("Kursi", KURSI)):
            kol = bpy.data.collections.new(nama_kol)
            sc.collection.children.link(kol)
            self.koleksi[nama_kol] = kol
            for nama, pos, rz in daftar:
                for o in adegan.impor(FURN / f"{nama}.gltf"):
                    for c in list(o.users_collection):
                        c.objects.unlink(o)
                    kol.objects.link(o)
                    if o.parent is None:
                        o.location = pos
                        o.rotation_mode = "XYZ"  # impor glTF memakai quaternion; euler diabaikan tanpa ini
                        o.rotation_euler.z = math.radians(rz)
                        o.parent = self.akar
        perabot = [o for kol in self.koleksi.values() for o in kol.objects]
        if adegan.ganti_tekstur(perabot, TEKSTUR) == 0:
            print(f"PERINGATAN tekstur tema {atlas.TEMA_PILIHAN} tidak terpasang")
        self.mage = adegan.lepas_aksesori(adegan.impor(MAGE))
        adegan.warnai_baju(self.mage)
        self.arm = next(o for o in self.mage if o.type == "ARMATURE")
        self.arm.parent = self.akar
        self.klip = adegan.muat_klip(RIG / "Rig_Medium_Simulation.glb")  # Sit_Chair_Idle
        adegan.siapkan_render()

    def lapisan(self, nama: str):
        return bpy.context.view_layer.layer_collection.children[nama]

    def atur(self, arah_derajat: float, tampil_mage: bool = True, sembunyi: tuple = ()) -> None:
        self.akar.rotation_mode = "XYZ"
        self.akar.rotation_euler.z = math.radians(arah_derajat)
        for nama in self.koleksi:
            lc = self.lapisan(nama)
            lc.exclude = nama in sembunyi
        for o in self.mage:
            o.hide_render = not tampil_mage


def frame_klip(aksi, n: int) -> list[float]:
    """n frame merata dari klip berulang (frame terakhir = frame pertama, tidak diulang)."""
    a, b = aksi.frame_range
    return [a + (b - a) * i / n for i in range(n)]


def pose_klip(s: Set, aksi, f: float) -> None:
    """Pasang pose klip di frame f lalu lepas aksinya agar pose bisa diubah sebelum render."""
    adegan.pasang_aksi(s.arm, aksi, 1)
    bpy.context.scene.frame_set(int(f), subframe=f - int(f))
    s.arm.animation_data.action = None


def tambah_rotasi(s: Set, delta: dict) -> None:
    for nama, (rx, ry, rz) in delta.items():
        pb = s.arm.pose.bones[nama]
        pb.rotation_mode = "QUATERNION"
        pb.rotation_quaternion = pb.rotation_quaternion @ Euler(
            (math.radians(rx), math.radians(ry), math.radians(rz)), "XYZ").to_quaternion()
    bpy.context.view_layer.update()


def render_latar(s: Set, gerakan: str, arah: str) -> Path:
    """Perabot saja (Mage disembunyikan), kamera bingkai Mage: acuan matte selisih, sekali per gerakan."""
    s.atur(ARAH[arah], tampil_mage=False)
    p = OUT / "frame" / f"{gerakan}_{arah}" / "latar.png"
    adegan.render(p)
    s.atur(ARAH[arah])
    return p


def render_frame(gerakan: str, arah: str, i: int, latar: Path) -> Path:
    p = OUT / "frame" / f"{gerakan}_{arah}" / f"f{i:02d}.png"
    adegan.render(p)
    matte(p, latar)
    return p


def matte(p: Path, latar: Path) -> None:
    """Matte selisih (Workbench tanpa holdout): buang piksel render p yang sama dengan latar (atlas.beda).

    Yang tersisa hanya bagian objek tambahan yang terlihat; bagian yang tertutup objek latar ikut terbuang.
    """
    from PIL import Image, ImageChops, ImageFilter
    penuh = Image.open(p).convert("RGBA")
    selisih = ImageChops.difference(penuh, Image.open(latar).convert("RGBA")).split()
    maks = functools.reduce(ImageChops.lighter, selisih)
    topeng = maks.point(lambda v: 255 if v > atlas.AMBANG_BEDA else 0)
    topeng = topeng.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))  # buang bintik derau ≤ 2 px
    Image.composite(penuh, Image.new("RGBA", penuh.size), topeng).save(p)


def jangkar_dicek(target: tuple, ukuran: tuple[int, int]) -> tuple[float, float]:
    """Jangkar lantai dari rumus (kamera.py), dibandingkan dengan kamera Blender aktif; beda > 1 px → PERINGATAN."""
    jx, jy = kamera.jangkar(target, LANTAI, *ukuran)
    bx, by = adegan.titik_di_gambar(Vector(LANTAI))
    if abs(jx - bx) * ukuran[0] > 1 or abs(jy - by) * ukuran[1] > 1:
        print(f"PERINGATAN jangkar rumus ({jx:.4f}, {jy:.4f}) ≠ Blender ({bx:.4f}, {by:.4f})")
    return jx, jy


def cek_tepi(nama: str, gambar: list) -> None:
    """Peringatan bila isi gambar menyentuh tepi bingkai (terpotong) → perbesar BINGKAI_* atau geser TARGET_*."""
    for i, g in enumerate(gambar):
        if atlas.menyentuh_tepi(g.getchannel("A").getbbox(), *g.size):
            print(f"PERINGATAN {nama} frame {i}: terpotong di tepi bingkai {g.size}")


def sheet_dan_gif(gerakan: str, arah: str, berkas: list[Path], fps: float) -> None:
    from PIL import Image  # Pillow di Python Blender (README apps/anim)
    gambar = [Image.open(f).convert("RGBA") for f in berkas]
    cek_tepi(f"{gerakan}_{arah}", gambar)
    w, h = gambar[0].size
    lembar = Image.new("RGBA", (w * len(gambar), h))
    for g, pos in zip(gambar, atlas.kotak_frame(len(gambar), w, h)):
        lembar.paste(g, pos)
    (SPRITES / "mage").mkdir(parents=True, exist_ok=True)
    lembar.save(SPRITES / "mage" / f"{gerakan}_{arah}.png")
    latar = []
    for g in gambar:
        b = Image.new("RGBA", g.size, (243, 244, 246, 255))
        b.alpha_composite(g)
        b = b.resize((w // 4, h // 4), Image.Resampling.LANCZOS)  # GIF pratinjau galeri: ¼ ukuran sprite 4×
        latar.append(b.convert("P", palette=Image.Palette.ADAPTIVE))
    (OUT / "gif").mkdir(parents=True, exist_ok=True)
    latar[0].save(OUT / "gif" / f"{gerakan}_{arah}.gif", save_all=True, append_images=latar[1:],
                  duration=round(1000 / fps), loop=0, disposal=2)


def siapkan_duduk(s: Set, gerakan: str, arah: str) -> Path:
    """Mage di kursi + kamera bingkai Mage; kembalikan render latar (perabot saja) untuk matte selisih."""
    s.atur(ARAH[arah])
    s.arm.location = (0, atlas.MAGE_DUDUK_Y, atlas.MAGE_ANGKAT_Z)
    adegan.kamera_ortho(Vector(TARGET_DUDUK), *atlas.BINGKAI_MAGE)
    return render_latar(s, gerakan, arah)


def jangkar_duduk() -> tuple[float, float]:
    return jangkar_dicek(TARGET_DUDUK, atlas.BINGKAI_MAGE)


def render_pose(gerakan: str, arah: str) -> dict:
    """Gerakan duduk buatan sendiri: anim/<gerakan>.json (rotasi tambahan di atas klip dasar)."""
    data = pose.baca_pose(json.loads((ANIM / "anim" / f"{gerakan}.json").read_text()))
    s = Set()
    latar = siapkan_duduk(s, gerakan, arah)
    aksi = s.klip[data["dasar"]]
    berkas = []
    for i in range(data["frame"]):
        pose_klip(s, aksi, aksi.frame_range[0] + 1)
        tambah_rotasi(s, pose.nilai_di(data, i))
        berkas.append(render_frame(gerakan, arah, i, latar))
    sheet_dan_gif(gerakan, arah, berkas, data["fps"])
    return {"fps": data["fps"], "jangkar": jangkar_duduk(), "frame": data["frame"]}


def render_diam(arah: str) -> dict:
    """Duduk diam = klip bawaan Sit_Chair_Idle, berulang."""
    s = Set()
    latar = siapkan_duduk(s, "diam", arah)
    aksi = s.klip["Sit_Chair_Idle"]
    detik = (aksi.frame_range[1] - aksi.frame_range[0]) / FPS_BLENDER
    n = min(round(detik * 8), atlas.LEBAR_SHEET_MAX // atlas.BINGKAI_MAGE[0])  # sheet ≤ LEBAR_SHEET_MAX
    berkas = []
    for i, f in enumerate(frame_klip(aksi, n)):
        pose_klip(s, aksi, f)
        berkas.append(render_frame("diam", arah, i, latar))
    fps = round(n / detik, 1)
    sheet_dan_gif("diam", arah, berkas, fps)
    return {"fps": fps, "jangkar": jangkar_duduk(), "frame": n}


def render_perabot() -> None:
    """Meja (bingkai besar, tanpa kursi) dan kursi (bingkai Mage; matte selisih (meja + kursi) − meja,
    agar ujung kursi yang masuk ke bawah meja tidak menimpa tepi meja). Tanpa Mage."""
    from PIL import Image
    s = Set()
    isi = {"meja": {}, "kursi": {}}
    for arah, derajat in ARAH.items():
        s.atur(derajat, tampil_mage=False, sembunyi=("Kursi",))
        adegan.kamera_ortho(Vector(TARGET_MEJA), *atlas.BINGKAI_MEJA)
        p_meja = SPRITES / f"meja_{arah}.png"
        adegan.render(p_meja)
        j_meja = jangkar_dicek(TARGET_MEJA, atlas.BINGKAI_MEJA)
        adegan.kamera_ortho(Vector(TARGET_DUDUK), *atlas.BINGKAI_MAGE)
        p_latar = OUT / "frame" / f"kursi_{arah}" / "latar.png"
        adegan.render(p_latar)  # meja saja, bingkai kursi
        s.atur(derajat, tampil_mage=False)
        p_kursi = SPRITES / f"kursi_{arah}.png"
        adegan.render(p_kursi)  # meja + kursi
        matte(p_kursi, p_latar)
        j_kursi = jangkar_dicek(TARGET_DUDUK, atlas.BINGKAI_MAGE)
        for nama, p, (jx, jy) in (("meja", p_meja, j_meja), ("kursi", p_kursi, j_kursi)):
            cek_tepi(p.stem, [Image.open(p).convert("RGBA")])
            isi[nama][arah] = {"gambar": p.name, "jangkar": {"x": round(jx, 4), "y": round(jy, 4)}}
    (SPRITES / "perabot.json").write_text(json.dumps(isi, indent=1))


def catat_waktu(gerakan: str, detik: float, ok: bool) -> None:
    p = OUT / "waktu.json"
    data = json.loads(p.read_text()) if p.exists() else {}
    data[gerakan] = {"detik": round(detik, 1), "ok": ok, "kapan": time.strftime("%Y-%m-%d %H:%M")}
    p.write_text(json.dumps(data, indent=1))
    baris = ["# Waktu render", "", "| Tahap | Detik | ✓/✗ | Kapan |", "|---|---|---|---|"]
    baris += [f"| {k} | {v['detik']} | {'✓' if v['ok'] else '✗'} | {v['kapan']} |" for k, v in data.items()]
    (OUT / "waktu.md").write_text("\n".join(baris) + "\n")


RENDER = {"diam": render_diam,
          **{g: functools.partial(render_pose, g) for g in ("mengetik", "berpikir", "angkat_tangan", "selebrasi")}}


def main() -> None:
    SPRITES.mkdir(parents=True, exist_ok=True)
    t = time.time()
    render_perabot()
    catat_waktu("perabot", time.time() - t, True)
    p_atlas = SPRITES / "mage" / "atlas.json"
    for g in GERAKAN:
        t = time.time()
        isi_arah = {}
        for arah in atlas.arah_gerakan(g):
            hasil = RENDER[g](arah)
            isi_arah[arah] = atlas.entri_arah(g, arah, hasil.get("frame", N_FRAME), hasil["jangkar"])
        w, h = atlas.BINGKAI_MAGE
        isi = {"fps": hasil["fps"], "ulang": True, "ukuran_frame": {"w": w, "h": h}, "arah": isi_arah}
        lama = json.loads(p_atlas.read_text()) if p_atlas.exists() else None
        p_atlas.write_text(json.dumps(atlas.gabung(lama, g, isi), indent=1))
        catat_waktu(g, time.time() - t, True)
        print(f"GERBANG {g} selesai {time.time() - t:.1f} detik")


if __name__ == "__main__":
    main()
