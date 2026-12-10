"""Data pose gerakan custom (anim/<gerakan>.json), fungsi murni tanpa bpy.

Format: {"dasar": <klip bawaan>, "frame": n, "fps": f,
         "kunci": [{"frame": i, "tulang": {<nama tulang>: [rx, ry, rz] derajat, tambahan atas klip dasar}}]}
Gerakan berulang: setelah kunci terakhir kembali ke kunci pertama di frame n.
"""
TULANG = {
    "root", "hips", "spine", "chest", "head",
    "upperarm.l", "lowerarm.l", "wrist.l", "hand.l",
    "upperarm.r", "lowerarm.r", "wrist.r", "hand.r",
    "upperleg.l", "lowerleg.l", "foot.l", "upperleg.r", "lowerleg.r", "foot.r",
}


def baca_pose(data: dict) -> dict:
    frame = data.get("frame")
    if not isinstance(data.get("dasar"), str) or not isinstance(frame, int) or frame < 1:
        raise ValueError("pose: 'dasar' (teks) dan 'frame' (angka ≥ 1) wajib")
    kunci = data.get("kunci")
    if not isinstance(kunci, list) or not kunci:
        raise ValueError("pose: 'kunci' minimal satu")
    hasil = []
    for k in kunci:
        f = k.get("frame")
        if not isinstance(f, int) or not 0 <= f < frame:
            raise ValueError(f"pose: frame kunci {f!r} harus 0–{frame - 1}")
        tulang = {}
        for nama, rot in k.get("tulang", {}).items():
            if nama not in TULANG:
                raise ValueError(f"pose: tulang tidak dikenal {nama!r}")
            if not isinstance(rot, list) or len(rot) != 3 or not all(isinstance(v, (int, float)) for v in rot):
                raise ValueError(f"pose: rotasi {nama} harus 3 angka")
            tulang[nama] = tuple(rot)
        hasil.append({"frame": f, "tulang": tulang})
    hasil.sort(key=lambda k: k["frame"])
    return {"dasar": data["dasar"], "frame": frame, "fps": data.get("fps", 10), "kunci": hasil}


def nilai_di(pose: dict, frame: float) -> dict:
    """Rotasi tambahan tiap tulang di frame ini (interpolasi linear, berulang)."""
    kunci, n = pose["kunci"], pose["frame"]
    semua = {t for k in kunci for t in k["tulang"]}
    f = frame % n
    sebelum = max((k for k in kunci if k["frame"] <= f), key=lambda k: k["frame"], default=kunci[-1])
    i = kunci.index(sebelum)
    sesudah = kunci[(i + 1) % len(kunci)]
    f0, f1 = sebelum["frame"], sesudah["frame"]
    if f1 <= f0:
        f1 += n
    if f < f0:
        f += n
    t = 0 if f1 == f0 else (f - f0) / (f1 - f0)
    nol = (0, 0, 0)
    return {
        nama: tuple(a + (b - a) * t for a, b in zip(sebelum["tulang"].get(nama, nol), sesudah["tulang"].get(nama, nol)))
        for nama in semua
    }
