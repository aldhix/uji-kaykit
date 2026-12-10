"""Render Mage: jalan × 4 arah, gerakan duduk × depan/serong, + meja/kursi, sheet + atlas + GIF (F01–F02).

Pemakaian: apps/anim/run.sh gerbang [jalan|duduk|mengetik|diam|berpikir|angkat_tangan|selebrasi ...]  (tanpa argumen = semua)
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
SPRITES = OUT / "sprites"
ARAH = atlas.DERAJAT_ARAH
ARAH_PERABOT = ("depan", "serong")
N_FRAME = 8
FPS_BLENDER = 24
# Meja kerja: karakter di belakang meja (+Y) menghadap kamera; layar monitor menghadap kursi.
MEJA = [("desk", (0, 0, 0), 0), ("monitor", (0, -0.3, 1.0), 180), ("keyboard", (0, 0.45, 1.0), 180),
        ("mouse", (-0.6, 0.45, 1.0), 180)]
KURSI = [("chair_desk_B", (0, atlas.KURSI_Y, 0), 0)]
TARGET_MEJA = (0, 0.4, 0.7)   # pusat bingkai 512 meja/kursi/Mage duduk
TARGET_JALAN = (0, 0, 0.9)    # pusat bingkai 256 Mage berjalan


class Set:
    """Satu adegan: akar (diputar per arah) berisi meja, kursi, dan Mage."""

    def __init__(self, dengan_perabot: bool):
        adegan.adegan_kosong()
        sc = bpy.context.scene
        self.akar = bpy.data.objects.new("Akar", None)
        sc.collection.objects.link(self.akar)
        self.koleksi = {}
        if dengan_perabot:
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
        self.mage = adegan.lepas_aksesori(adegan.impor(MAGE))
        adegan.warnai_baju(self.mage)
        self.arm = next(o for o in self.mage if o.type == "ARMATURE")
        self.arm.parent = self.akar
        self.klip = {**adegan.muat_klip(RIG / "Rig_Medium_MovementBasic.glb"),
                     **adegan.muat_klip(RIG / "Rig_Medium_Simulation.glb")}
        adegan.siapkan_render()

    def lapisan(self, nama: str):
        return bpy.context.view_layer.layer_collection.children[nama]

    def atur(self, arah_derajat: float, holdout: bool, tampil_mage: bool = True, sembunyi: tuple = ()) -> None:
        self.akar.rotation_mode = "XYZ"
        self.akar.rotation_euler.z = math.radians(arah_derajat)
        for nama in self.koleksi:
            lc = self.lapisan(nama)
            lc.holdout = holdout
            lc.exclude = nama in sembunyi
        for o in self.mage:
            o.hide_render = not tampil_mage


def frame_klip(aksi, n: int, berulang: bool) -> list[float]:
    a, b = aksi.frame_range
    if berulang:
        return [a + (b - a) * i / n for i in range(n)]
    return [a + (b - a) * i / (n - 1) for i in range(n)]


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


def tinggi_pinggul(s: Set) -> float:
    bpy.context.view_layer.update()
    return (s.arm.matrix_world @ s.arm.pose.bones["hips"].head).z - s.arm.location.z


def render_frame(gerakan: str, arah: str, i: int) -> Path:
    p = OUT / "frame" / f"{gerakan}_{arah}" / f"f{i:02d}.png"
    adegan.render(p)
    return p


def sheet_dan_gif(gerakan: str, arah: str, berkas: list[Path], fps: float) -> None:
    from PIL import Image  # Pillow di Python Blender (README apps/anim)
    gambar = [Image.open(f).convert("RGBA") for f in berkas]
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
        latar.append(b.convert("P", palette=Image.Palette.ADAPTIVE))
    (OUT / "gif").mkdir(parents=True, exist_ok=True)
    latar[0].save(OUT / "gif" / f"{gerakan}_{arah}.gif", save_all=True, append_images=latar[1:],
                  duration=round(1000 / fps), loop=0, disposal=2)


def render_jalan(arah: str) -> dict:
    s = Set(dengan_perabot=False)
    s.atur(ARAH[arah], holdout=False)
    aksi = s.klip["Walking_A"]
    adegan.kamera_52(0, Vector(TARGET_JALAN), 256, 256)
    berkas = []
    for i, f in enumerate(frame_klip(aksi, N_FRAME, berulang=True)):
        pose_klip(s, aksi, f)
        berkas.append(render_frame("jalan", arah, i))
    detik = (aksi.frame_range[1] - aksi.frame_range[0]) / FPS_BLENDER
    fps = round(N_FRAME / detik, 1)
    sheet_dan_gif("jalan", arah, berkas, fps)
    return {"fps": fps, "jangkar": kamera.jangkar(TARGET_JALAN, (0, 0, 0), 256, 256)}


def siapkan_duduk(s: Set, arah: str) -> None:
    s.atur(ARAH[arah], holdout=True)
    s.arm.location = (0, atlas.MAGE_DUDUK_Y, 0)
    adegan.kamera_52(0, Vector(TARGET_MEJA), 512, 512)


def render_duduk(arah: str) -> dict:
    s = Set(dengan_perabot=True)
    siapkan_duduk(s, arah)
    aksi = s.klip["Sit_Chair_Down"]
    daftar = frame_klip(aksi, N_FRAME, berulang=False)
    pose_klip(s, aksi, daftar[0])
    h_berdiri = tinggi_pinggul(s)
    pose_klip(s, aksi, daftar[-1])
    h_duduk = tinggi_pinggul(s)
    berkas = []
    for i, f in enumerate(daftar):
        pose_klip(s, aksi, f)
        turun = (h_berdiri - tinggi_pinggul(s)) / (h_berdiri - h_duduk)
        s.arm.location.z = atlas.MAGE_ANGKAT_Z * max(0.0, min(1.0, turun))  # naik ke dudukan kursi
        berkas.append(render_frame("duduk", arah, i))
    fps = round((N_FRAME - 1) / ((daftar[-1] - daftar[0]) / FPS_BLENDER), 1)
    sheet_dan_gif("duduk", arah, berkas, fps)
    return {"fps": fps, "jangkar": kamera.jangkar(TARGET_MEJA, (0, 0, 0), 512, 512)}


def render_pose(gerakan: str, arah: str) -> dict:
    """Gerakan duduk buatan sendiri: anim/<gerakan>.json (rotasi tambahan di atas klip dasar)."""
    data = pose.baca_pose(json.loads((ANIM / "anim" / f"{gerakan}.json").read_text()))
    s = Set(dengan_perabot=True)
    siapkan_duduk(s, arah)
    s.arm.location.z = atlas.MAGE_ANGKAT_Z
    aksi = s.klip[data["dasar"]]
    berkas = []
    for i in range(data["frame"]):
        pose_klip(s, aksi, aksi.frame_range[0] + 1)
        tambah_rotasi(s, pose.nilai_di(data, i))
        berkas.append(render_frame(gerakan, arah, i))
    sheet_dan_gif(gerakan, arah, berkas, data["fps"])
    return {"fps": data["fps"], "jangkar": kamera.jangkar(TARGET_MEJA, (0, 0, 0), 512, 512), "frame": data["frame"]}


def render_diam(arah: str) -> dict:
    """Duduk diam = klip bawaan Sit_Chair_Idle, berulang."""
    s = Set(dengan_perabot=True)
    siapkan_duduk(s, arah)
    s.arm.location.z = atlas.MAGE_ANGKAT_Z
    aksi = s.klip["Sit_Chair_Idle"]
    detik = (aksi.frame_range[1] - aksi.frame_range[0]) / FPS_BLENDER
    n = min(round(detik * 8), atlas.LEBAR_SHEET_MAX // 512)  # sheet ≤ 4096 px (batas tekstur WebGL HP)
    berkas = []
    for i, f in enumerate(frame_klip(aksi, n, berulang=True)):
        pose_klip(s, aksi, f)
        berkas.append(render_frame("diam", arah, i))
    fps = round(n / detik, 1)
    sheet_dan_gif("diam", arah, berkas, fps)
    return {"fps": fps, "jangkar": kamera.jangkar(TARGET_MEJA, (0, 0, 0), 512, 512), "frame": n}


def render_perabot() -> None:
    s = Set(dengan_perabot=True)
    adegan.kamera_52(0, Vector(TARGET_MEJA), 512, 512)
    jangkar = kamera.jangkar(TARGET_MEJA, (0, 0, 0), 512, 512)
    isi = {"meja": {}, "kursi": {}, "titik_duduk": {}}
    for arah in ARAH_PERABOT:
        derajat = ARAH[arah]
        for nama, sembunyi in (("meja", ("Kursi",)), ("kursi", ("Meja",))):
            s.atur(derajat, holdout=False, tampil_mage=False, sembunyi=sembunyi)
            adegan.render(SPRITES / f"{nama}_{arah}.png")
            isi[nama][arah] = {"gambar": f"{nama}_{arah}.png",
                               "jangkar": {"x": round(jangkar[0], 4), "y": round(jangkar[1], 4)}}
        x, y = atlas.titik_duduk(derajat)
        isi["titik_duduk"][arah] = {"x": round(x, 4), "y": round(y, 4)}
    (SPRITES / "perabot.json").write_text(json.dumps(isi, indent=1))


def catat_waktu(gerakan: str, detik: float, ok: bool) -> None:
    p = OUT / "waktu.json"
    data = json.loads(p.read_text()) if p.exists() else {}
    data[gerakan] = {"detik": round(detik, 1), "ok": ok, "kapan": time.strftime("%Y-%m-%d %H:%M")}
    p.write_text(json.dumps(data, indent=1))
    baris = ["# Waktu render", "", "| Tahap | Detik | ✓/✗ | Kapan |", "|---|---|---|---|"]
    baris += [f"| {k} | {v['detik']} | {'✓' if v['ok'] else '✗'} | {v['kapan']} |" for k, v in data.items()]
    (OUT / "waktu.md").write_text("\n".join(baris) + "\n")


RENDER = {"jalan": render_jalan, "duduk": render_duduk, "diam": render_diam,
          **{g: functools.partial(render_pose, g) for g in ("mengetik", "berpikir", "angkat_tangan", "selebrasi")}}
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
    lebar = 256 if g == "jalan" else 512
    isi = {"fps": hasil["fps"], "ulang": g != "duduk", "ukuran_frame": {"w": lebar, "h": lebar}, "arah": isi_arah}
    lama = json.loads(p_atlas.read_text()) if p_atlas.exists() else None
    p_atlas.write_text(json.dumps(atlas.gabung(lama, g, isi), indent=1))
    catat_waktu(g, time.time() - t, True)
    print(f"GERBANG {g} selesai {time.time() - t:.1f} detik")
