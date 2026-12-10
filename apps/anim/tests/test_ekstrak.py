import tempfile
import unittest
import zipfile
from pathlib import Path

from scripts import ekstrak


class TestEkstrak(unittest.TestCase):
    def test_jalan_ulang_tidak_mengekstrak_lagi(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            z = d / "Paket.zip"
            with zipfile.ZipFile(z, "w") as f:
                f.writestr("Paket/a.gltf", "{}")
            tujuan = d / "ekstrak"
            self.assertTrue(ekstrak.ekstrak_zip(z, tujuan))
            (tujuan / "Paket" / "a.gltf").write_text("diubah")
            self.assertFalse(ekstrak.ekstrak_zip(z, tujuan))
            self.assertEqual((tujuan / "Paket" / "a.gltf").read_text(), "diubah")

    def test_tolak_path_keluar_folder(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            z = d / "Jahat.zip"
            with zipfile.ZipFile(z, "w") as f:
                f.writestr("../luar.txt", "x")
            with self.assertRaises(ValueError):
                ekstrak.ekstrak_zip(z, d / "ekstrak")
            self.assertFalse((d / "luar.txt").exists())


if __name__ == "__main__":
    unittest.main()
