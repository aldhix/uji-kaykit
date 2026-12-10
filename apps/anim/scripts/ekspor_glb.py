"""Ekspor adegan F03 (meja + kursi + karakter duduk, data/desk-layout.json) + 3 klip gerakan → apps/web/public/model/kantor.glb (F04).

Pemakaian: apps/anim/run.sh ekspor
Pose JSON (anim/<gerakan>.json) dipanggang di atas Sit_Chair_Idle menjadi klip glTF, karena sumbu tulang
Blender ≠ glTF (pose JSON tidak bisa dipakai langsung di web). Kontrak klip/objek: scripts/glb.py.
"""
import json
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import glb, layout, pose, set_kantor, ukur  # noqa: E402

KELUAR = set_kantor.ANIM.parents[1] / "apps/web/public/model/kantor.glb"


def kunci_semua(tulang, frame: float) -> None:
    for pb in tulang:
        pb.keyframe_insert("location", frame=frame)
        pb.keyframe_insert("rotation_quaternion", frame=frame)


def panggang(s: set_kantor.Set, dasar, nama: str):
    """Pose JSON → aksi Blender; kunci penutup = kunci awal agar berulang mulus."""
    data = pose.baca_pose(json.loads((set_kantor.ANIM / "anim" / f"{nama}.json").read_text()))
    aksi = bpy.data.actions.new(nama)
    langkah = glb.FPS / data["fps"]  # frame Blender per frame pose
    tulang = list(s.arm.pose.bones)
    for i in range(data["frame"] + 1):
        # Pose disusun tanpa aksi terpasang: view_layer.update() di tambah_rotasi akan menimpa pose
        # dengan nilai aksi (kunci pertama) bila aksi sudah terpasang → semua kunci sama, tangan diam.
        set_kantor.pose_klip(s, dasar, dasar.frame_range[0] + 1)
        set_kantor.tambah_rotasi(s, pose.nilai_di(data, i % data["frame"]))
        s.arm.animation_data.action = aksi
        if s.arm.animation_data.action_suitable_slots:
            s.arm.animation_data.action_slot = s.arm.animation_data.action_suitable_slots[0]
        kunci_semua(tulang, 1 + i * langkah)
    print(f"klip {nama}: {data['frame']} kunci, {data['fps']} fps")
    return aksi


def periksa(s: set_kantor.Set, aksi: dict) -> None:
    """Tangan Mengetik pas di keyboard + kepala tidak menutupi monitor + tanpa tembus; gagal sebelum glb lama ditimpa."""
    monitor = [p["nama"] for p in s.layout["props"] if p["model"] == "monitor"]
    tangan = ukur.ukur_tangan(s, aksi["mengetik"])
    tutup = ukur.ukur_tutup(s, list(aksi.values()), monitor)
    print(f"UKUR tangan ke keyboard {tangan:.3f} (batas {layout.BATAS_TANGAN}); "
          + ", ".join(f"{m} tertutup {v:.0f}%" for m, v in tutup.items()) + f" (batas {layout.BATAS_TUTUP:.0f}%)")
    tembus, dalam_kursi = ukur.ukur_tembus(s, list(aksi.values()), monitor)
    kursi = s.layout["kursi"]["nama"]
    print("UKUR tembus " + ", ".join(f"{o} {n} titik" for o, n in tembus.items())
          + f"; {kursi} {dalam_kursi * 100:.1f} cm (batas {layout.BATAS_KURSI * 100:.0f} cm)")
    masalah = (layout.masalah_ukur(tangan, tutup) + layout.masalah_tembus(tembus)
               + layout.masalah_kursi(kursi, dalam_kursi))
    if masalah:
        raise SystemExit("EKSPOR GAGAL: " + "; ".join(masalah))


def main() -> None:
    bpy.context.scene.render.fps = glb.FPS
    s = set_kantor.Set()
    s.arm.animation_data_create()
    dasar = s.klip["Sit_Chair_Idle"]
    diam = dasar.copy()
    diam.name = "diam"
    aksi = {"diam": diam, **{n: panggang(s, dasar, n) for n in glb.KLIP_POSE}}
    for a in list(bpy.data.actions):
        if a not in aksi.values():
            bpy.data.actions.remove(a)
    for a in aksi.values():
        a.use_fake_user = True
    periksa(s, aksi)
    s.arm.animation_data.action = diam
    for o in bpy.data.objects:
        o.hide_render = False
        o.hide_set(False)
    for lc in bpy.context.view_layer.layer_collection.children:
        lc.exclude = False
    KELUAR.parent.mkdir(parents=True, exist_ok=True)
    sementara = KELUAR.with_suffix(".tmp.glb")  # glb lama baru diganti setelah lulus cek_glb
    bpy.ops.export_scene.gltf(filepath=str(sementara), export_format="GLB", export_animation_mode="ACTIONS",
                              export_cameras=False, export_lights=False)
    masalah = glb.cek_glb(sementara.read_bytes())
    if masalah:
        sementara.unlink()
        raise SystemExit("EKSPOR GAGAL (glb lama tetap): " + "; ".join(masalah))
    sementara.replace(KELUAR)
    print("EKSPOR", KELUAR, round(KELUAR.stat().st_size / 1024), "KB", list(aksi))


if __name__ == "__main__":
    main()
