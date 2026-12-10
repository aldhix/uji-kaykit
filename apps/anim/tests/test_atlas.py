import unittest

from scripts import atlas


class TestAtlas(unittest.TestCase):
    def test_kotak_frame_berjajar_horizontal(self):
        self.assertEqual(atlas.kotak_frame(3, 256, 256), [(0, 0), (256, 0), (512, 0)])

    def test_entri_arah(self):
        e = atlas.entri_arah("jalan", "depan", 8, (0.5, 0.86123))
        self.assertEqual(e, {"gambar": "jalan_depan.png", "frame": 8, "jangkar": {"x": 0.5, "y": 0.8612}})

    def test_gabung_atlas_menimpa_gerakan_lama_saja(self):
        lama = {"px_per_petak": 128, "gerakan": {"jalan": {"fps": 1}, "duduk": {"fps": 1}}}
        baru = atlas.gabung(lama, "duduk", {"fps": 10})
        self.assertEqual(baru["gerakan"], {"jalan": {"fps": 1}, "duduk": {"fps": 10}})
        self.assertEqual(lama["gerakan"]["duduk"], {"fps": 1})  # tidak mengubah data asal

    def test_gabung_dari_kosong(self):
        baru = atlas.gabung(None, "jalan", {"fps": 10})
        self.assertEqual(baru, {"px_per_petak": 128, "gerakan": {"jalan": {"fps": 10}}})


class TestMejaKerja(unittest.TestCase):
    def test_titik_duduk_depan(self):
        x, y = atlas.titik_duduk(0)
        self.assertAlmostEqual(x, 0, places=4)
        self.assertAlmostEqual(y, -atlas.MAGE_DUDUK_Y, places=4)

    def test_titik_duduk_serong_diputar(self):
        import math
        x, y = atlas.titik_duduk(40)
        r = math.radians(40)
        self.assertAlmostEqual(x, -atlas.MAGE_DUDUK_Y * math.sin(r), places=4)
        self.assertAlmostEqual(y, -atlas.MAGE_DUDUK_Y * math.cos(r), places=4)
