import unittest

from scripts import atlas


class TestAtlas(unittest.TestCase):
    def test_kotak_frame_berjajar_horizontal(self):
        self.assertEqual(atlas.kotak_frame(3, 256, 256), [(0, 0), (256, 0), (512, 0)])

    def test_entri_arah(self):
        e = atlas.entri_arah("mengetik", "depan", 8, (0.5, 0.86123))
        self.assertEqual(e, {"gambar": "mengetik_depan.png", "frame": 8, "jangkar": {"x": 0.5, "y": 0.8612}})

    def test_gabung_atlas_menimpa_gerakan_lama_saja(self):
        lama = {"px_per_petak": 128, "gerakan": {"diam": {"fps": 1}, "mengetik": {"fps": 1}}}
        baru = atlas.gabung(lama, "mengetik", {"fps": 10})
        self.assertEqual(baru["gerakan"], {"diam": {"fps": 1}, "mengetik": {"fps": 10}})
        self.assertEqual(lama["gerakan"]["mengetik"], {"fps": 1})  # tidak mengubah data asal

    def test_gabung_membuang_gerakan_yang_sudah_dihapus(self):
        lama = {"px_per_petak": 128, "gerakan": {"jalan": {"fps": 1}, "duduk": {"fps": 1}, "diam": {"fps": 2}}}
        baru = atlas.gabung(lama, "mengetik", {"fps": 10})
        self.assertEqual(baru["gerakan"], {"diam": {"fps": 2}, "mengetik": {"fps": 10}})

    def test_gabung_dari_kosong(self):
        baru = atlas.gabung(None, "diam", {"fps": 10})
        self.assertEqual(baru, {"px_per_petak": 128, "gerakan": {"diam": {"fps": 10}}})


class TestArahGerakan(unittest.TestCase):
    def test_semua_gerakan_dua_arah(self):
        for g in atlas.GERAKAN:
            self.assertEqual(atlas.arah_gerakan(g), ["depan", "serong"])

    def test_derajat_arah(self):
        self.assertEqual(atlas.DERAJAT_ARAH, {"depan": 0, "serong": 40})

    def test_lima_gerakan_di_meja(self):
        self.assertEqual(atlas.GERAKAN, ["diam", "mengetik", "berpikir", "angkat_tangan", "selebrasi"])


class TestBatasSheet(unittest.TestCase):
    def test_sheet_512_maks_8_frame(self):
        self.assertEqual(atlas.LEBAR_SHEET_MAX // 512, 8)
