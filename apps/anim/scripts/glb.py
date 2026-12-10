"""Kontrak kantor.glb (F04) + pemeriksa tanpa Blender. Satu sumber untuk ekspor_glb.py dan test."""
import json
import struct

# Urutan = urutan tombol di web. `diam` = klip bawaan Sit_Chair_Idle; sisanya pose JSON dipanggang.
KLIP = ("diam", "mengetik", "berpikir")
KLIP_POSE = tuple(k for k in KLIP if k != "diam")
AKAR = "Akar"
AWALAN_KARAKTER = "Karakter_"  # mesh karakter diberi nama umum (Knight_Body → Karakter_Body), web tidak bergantung karakter
OBJEK_WAJIB = ("desk_large", "monitor_kiri", "monitor_kanan", "keyboard", "chair_desk_B",
               AWALAN_KARAKTER + "Body")  # perabot: nama dari desk-layout.json
BATAS_BYTE = 1024 * 1024
FPS = 24

_MAGIC = 0x46546C67  # "glTF"
_JSON = 0x4E4F534A


def baca_json(data: bytes) -> dict:
    """Ambil potongan JSON pertama dari file glb."""
    if len(data) < 20 or struct.unpack_from("<I", data, 0)[0] != _MAGIC:
        raise ValueError("bukan file glb")
    panjang, jenis = struct.unpack_from("<II", data, 12)
    if jenis != _JSON:
        raise ValueError("potongan pertama glb bukan JSON")
    return json.loads(data[20:20 + panjang])


def _bergerak(isi: dict, animasi: dict) -> bool:
    """Klip bergerak bila ada kanal rotasi > 2 kunci (eksportir glTF meringkas kanal datar jadi 2 kunci)."""
    akses = isi.get("accessors", [])
    return any(akses[animasi["samplers"][k["sampler"]]["input"]]["count"] > 2
               for k in animasi.get("channels", []) if k["target"]["path"] == "rotation")


def cek_glb(data: bytes, batas_byte: int = BATAS_BYTE) -> list[str]:
    """Daftar masalah terhadap kontrak (kosong = lulus)."""
    isi = baca_json(data)
    klip = {a.get("name") for a in isi.get("animations", [])}
    objek = {n.get("name") for n in isi.get("nodes", [])}
    masalah = [f"klip {k} tidak ada" for k in KLIP if k not in klip]
    masalah += [f"klip {k} tidak boleh ada" for k in sorted(klip - set(KLIP))]
    masalah += [f"objek {o} tidak ada" for o in OBJEK_WAJIB if o not in objek]
    for a in isi.get("animations", []):
        if a.get("name") in KLIP_POSE and not _bergerak(isi, a):
            masalah.append(f"klip {a['name']} tidak bergerak (rotasi ≤ 2 kunci)")
    simpul = isi.get("nodes", [])
    akar = [simpul[i].get("name") for i in isi.get("scenes", [{}])[0].get("nodes", [])]
    if akar != [AKAR]:
        masalah.append(f"akar adegan bukan {AKAR}")
    if isi.get("cameras"):
        masalah.append("glb tidak boleh berisi kamera")
    if "KHR_lights_punctual" in isi.get("extensionsUsed", []):
        masalah.append("glb tidak boleh berisi cahaya")
    if len(data) > batas_byte:
        masalah.append(f"ukuran {len(data)} byte > {batas_byte}")
    return masalah
