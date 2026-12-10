import json
import struct
import unittest

from scripts import glb


def buat_glb(animasi: list[str], objek: list[str]) -> bytes:
    """glb minimal: header + potongan JSON (cukup untuk dibaca cek_glb)."""
    isi = json.dumps({"animations": [{"name": n} for n in animasi],
                      "nodes": [{"name": n} for n in objek]}).encode()
    isi += b" " * (-len(isi) % 4)
    potongan = struct.pack("<II", len(isi), 0x4E4F534A) + isi
    return struct.pack("<III", 0x46546C67, 2, 12 + len(potongan)) + potongan


LENGKAP = buat_glb(list(glb.KLIP), ["Akar", *glb.OBJEK_WAJIB])


class TestKontrak(unittest.TestCase):
    def test_tiga_klip_urut_tombol(self):
        self.assertEqual(glb.KLIP, ("diam", "mengetik", "berpikir"))

    def test_klip_pose_tanpa_diam(self):
        self.assertEqual(glb.KLIP_POSE, ("mengetik", "berpikir"))


class TestCekGlb(unittest.TestCase):
    def test_lengkap_tanpa_masalah(self):
        self.assertEqual(glb.cek_glb(LENGKAP), [])

    def test_klip_kurang_dilaporkan(self):
        data = buat_glb(["diam", "mengetik"], list(glb.OBJEK_WAJIB))
        self.assertEqual(glb.cek_glb(data), ["klip berpikir tidak ada"])

    def test_klip_lebih_dilaporkan(self):
        data = buat_glb([*glb.KLIP, "selebrasi"], list(glb.OBJEK_WAJIB))
        self.assertEqual(glb.cek_glb(data), ["klip selebrasi tidak boleh ada"])

    def test_objek_kurang_dilaporkan(self):
        data = buat_glb(list(glb.KLIP), [o for o in glb.OBJEK_WAJIB if o != "Mage_Body"])
        self.assertEqual(glb.cek_glb(data), ["objek Mage_Body tidak ada"])

    def test_bukan_glb_ditolak(self):
        with self.assertRaises(ValueError):
            glb.cek_glb(b"bukan glb sama sekali")

    def test_terlalu_besar_dilaporkan(self):
        self.assertEqual(glb.cek_glb(LENGKAP, batas_byte=10), [f"ukuran {len(LENGKAP)} byte > 10"])


if __name__ == "__main__":
    unittest.main()
