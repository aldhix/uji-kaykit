"""Ekspor adegan F03 (meja pastel + kursi + Mage duduk) + 3 klip gerakan → apps/web/public/model/kantor.glb (F04).

Pemakaian: apps/anim/run.sh ekspor
Pose JSON (anim/<gerakan>.json) dipanggang di atas Sit_Chair_Idle menjadi klip glTF, karena sumbu tulang
Blender ≠ glTF (pose JSON tidak bisa dipakai langsung di web). Kontrak klip/objek: scripts/glb.py.
"""
import json
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from scripts import atlas, gerbang, glb, pose  # noqa: E402

KELUAR = gerbang.ANIM.parents[1] / "apps/web/public/model/kantor.glb"


def kunci_semua(tulang, frame: float) -> None:
    for pb in tulang:
        pb.keyframe_insert("location", frame=frame)
        pb.keyframe_insert("rotation_quaternion", frame=frame)


def panggang(s: gerbang.Set, dasar, nama: str):
    """Pose JSON → aksi Blender; kunci penutup = kunci awal agar berulang mulus."""
    data = pose.baca_pose(json.loads((gerbang.ANIM / "anim" / f"{nama}.json").read_text()))
    aksi = bpy.data.actions.new(nama)
    langkah = glb.FPS / data["fps"]  # frame Blender per frame pose
    tulang = list(s.arm.pose.bones)
    for i in range(data["frame"] + 1):
        # Pose disusun tanpa aksi terpasang: view_layer.update() di tambah_rotasi akan menimpa pose
        # dengan nilai aksi (kunci pertama) bila aksi sudah terpasang → semua kunci sama, tangan diam.
        gerbang.pose_klip(s, dasar, dasar.frame_range[0] + 1)
        gerbang.tambah_rotasi(s, pose.nilai_di(data, i % data["frame"]))
        s.arm.animation_data.action = aksi
        if s.arm.animation_data.action_suitable_slots:
            s.arm.animation_data.action_slot = s.arm.animation_data.action_suitable_slots[0]
        kunci_semua(tulang, 1 + i * langkah)
    print(f"klip {nama}: {data['frame']} kunci, {data['fps']} fps")
    return aksi


def main() -> None:
    bpy.context.scene.render.fps = glb.FPS
    s = gerbang.Set()
    s.atur(atlas.DERAJAT_ARAH["depan"])
    s.arm.location = (0, atlas.MAGE_DUDUK_Y, atlas.MAGE_ANGKAT_Z)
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
    s.arm.animation_data.action = diam
    for o in bpy.data.objects:
        o.hide_render = False
        o.hide_set(False)
    for lc in bpy.context.view_layer.layer_collection.children:
        lc.exclude = False
    KELUAR.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(KELUAR), export_format="GLB", export_animation_mode="ACTIONS",
                              export_cameras=False, export_lights=False)
    masalah = glb.cek_glb(KELUAR.read_bytes())
    if masalah:
        raise SystemExit("EKSPOR GAGAL: " + "; ".join(masalah))
    print("EKSPOR", KELUAR, round(KELUAR.stat().st_size / 1024), "KB", list(aksi))


if __name__ == "__main__":
    main()
