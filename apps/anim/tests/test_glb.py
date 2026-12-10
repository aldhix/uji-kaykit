import json
import struct
import unittest

from scripts import glb


def buat_glb(animasi: list[str], objek: list[str], tambahan: dict | None = None, kunci: dict | None = None) -> bytes:
    """glb minimal: header + potongan JSON (cukup untuk dibaca cek_glb). Objek pertama = akar adegan.
    Tiap klip punya 1 kanal rotasi; `kunci` = {klip: 0 (2 kunci = diam) | 1 (9 kunci, bawaan)}."""
    kunci = kunci or {}
    isi = json.dumps({"animations": [{"name": n, "channels": [{"sampler": 0, "target": {"path": "rotation"}}],
                                      "samplers": [{"input": kunci.get(n, 1)}]} for n in animasi],
                      "accessors": [{"count": 2}, {"count": 9}],
                      "nodes": [{"name": n} for n in objek],
                      "scenes": [{"nodes": [0]}], **(tambahan or {})}).encode()
    isi += b" " * (-len(isi) % 4)
    potongan = struct.pack("<II", len(isi), 0x4E4F534A) + isi
    return struct.pack("<III", 0x46546C67, 2, 12 + len(potongan)) + potongan


LENGKAP = buat_glb(list(glb.KLIP), ["Akar", *glb.OBJEK_WAJIB])


class TestKontrak(unittest.TestCase):
    def test_tiga_klip_urut_tombol(self):
        self.assertEqual(glb.KLIP, ("diam", "mengetik", "berpikir"))

    def test_klip_pose_tanpa_diam(self):
        self.assertEqual(glb.KLIP_POSE, ("mengetik", "berpikir"))


class TestSatuSumber(unittest.TestCase):
    def test_objek_wajib_sama_dengan_web(self):
        import re
        from pathlib import Path
        ts = (Path(__file__).resolve().parents[2] / "web/src/types/model.ts").read_text()
        isi = re.search(r"OBJEK_WAJIB\s*=\s*\[(.*?)\]", ts, re.S)
        self.assertIsNotNone(isi, "OBJEK_WAJIB tidak ditemukan di model.ts")
        self.assertEqual(tuple(re.findall(r"'([^']+)'", isi.group(1))), glb.OBJEK_WAJIB)


class TestCekGlb(unittest.TestCase):
    def test_lengkap_tanpa_masalah(self):
        self.assertEqual(glb.cek_glb(LENGKAP), [])

    def test_klip_kurang_dilaporkan(self):
        data = buat_glb(["diam", "mengetik"], ["Akar", *glb.OBJEK_WAJIB])
        self.assertEqual(glb.cek_glb(data), ["klip berpikir tidak ada"])

    def test_klip_lebih_dilaporkan(self):
        data = buat_glb([*glb.KLIP, "selebrasi"], ["Akar", *glb.OBJEK_WAJIB])
        self.assertEqual(glb.cek_glb(data), ["klip selebrasi tidak boleh ada"])

    def test_objek_kurang_dilaporkan(self):
        data = buat_glb(list(glb.KLIP), ["Akar", *(o for o in glb.OBJEK_WAJIB if o != "Karakter_Body")])
        self.assertEqual(glb.cek_glb(data), ["objek Karakter_Body tidak ada"])

    def test_akar_bukan_akar_dilaporkan(self):
        data = buat_glb(list(glb.KLIP), [*glb.OBJEK_WAJIB, "Akar"])
        self.assertEqual(glb.cek_glb(data), ["akar adegan bukan Akar"])

    def test_kamera_dilaporkan(self):
        data = buat_glb(list(glb.KLIP), ["Akar", *glb.OBJEK_WAJIB], {"cameras": [{"type": "orthographic"}]})
        self.assertEqual(glb.cek_glb(data), ["glb tidak boleh berisi kamera"])

    def test_cahaya_dilaporkan(self):
        data = buat_glb(list(glb.KLIP), ["Akar", *glb.OBJEK_WAJIB], {"extensionsUsed": ["KHR_lights_punctual"]})
        self.assertEqual(glb.cek_glb(data), ["glb tidak boleh berisi cahaya"])

    def test_klip_pose_tanpa_gerakan_dilaporkan(self):
        data = buat_glb(list(glb.KLIP), ["Akar", *glb.OBJEK_WAJIB], kunci={"mengetik": 0})
        self.assertEqual(glb.cek_glb(data), ["klip mengetik tidak bergerak (rotasi ≤ 2 kunci)"])

    def test_bukan_glb_ditolak(self):
        with self.assertRaises(ValueError):
            glb.cek_glb(b"bukan glb sama sekali")

    def test_terlalu_besar_dilaporkan(self):
        self.assertEqual(glb.cek_glb(LENGKAP, batas_byte=10), [f"ukuran {len(LENGKAP)} byte > 10"])


if __name__ == "__main__":
    unittest.main()
