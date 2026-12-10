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

    def test_gabung_memperbarui_px_per_petak_lama(self):
        baru = atlas.gabung({"px_per_petak": 128, "gerakan": {}}, "diam", {"fps": 2})
        self.assertEqual(baru["px_per_petak"], 512)

    def test_gabung_dari_kosong(self):
        baru = atlas.gabung(None, "diam", {"fps": 10})
        self.assertEqual(baru, {"px_per_petak": 512, "gerakan": {"diam": {"fps": 10}}})


class TestArahGerakan(unittest.TestCase):
    def test_semua_gerakan_satu_arah(self):
        for g in atlas.GERAKAN:
            self.assertEqual(atlas.arah_gerakan(g), ["depan"])

    def test_set_diputar_180_monitor_ke_kamera(self):
        self.assertEqual(atlas.DERAJAT_ARAH, {"depan": 180})

    def test_lima_gerakan_di_meja(self):
        self.assertEqual(atlas.GERAKAN, ["diam", "mengetik", "berpikir", "angkat_tangan", "selebrasi"])


class TestBingkai(unittest.TestCase):
    def test_sheet_mage_maks_8_frame(self):
        self.assertEqual(atlas.LEBAR_SHEET_MAX, 8192)
        self.assertEqual(atlas.LEBAR_SHEET_MAX // atlas.BINGKAI_MAGE[0], 8)

    def test_bingkai_4x(self):
        self.assertEqual(atlas.BINGKAI_MAGE, (1024, 1536))
        self.assertEqual(atlas.BINGKAI_MEJA, (2048, 1792))

    def test_menyentuh_tepi(self):
        self.assertFalse(atlas.menyentuh_tepi((10, 10, 1014, 1270), 1024, 1280))
        self.assertTrue(atlas.menyentuh_tepi((0, 10, 500, 600), 1024, 1280))
        self.assertTrue(atlas.menyentuh_tepi((10, 10, 1024, 600), 1024, 1280))
        self.assertTrue(atlas.menyentuh_tepi((10, 10, 500, 1280), 1024, 1280))
        self.assertFalse(atlas.menyentuh_tepi(None, 1024, 1280))  # gambar kosong


class TestMatteSelisih(unittest.TestCase):
    """Sprite Mage = piksel adegan penuh yang beda dari render perabot saja (Workbench tanpa holdout)."""

    def test_piksel_sama_dibuang(self):
        self.assertFalse(atlas.beda((120, 80, 60, 255), (120, 80, 60, 255)))

    def test_beda_kecil_di_bawah_ambang_dibuang(self):
        self.assertFalse(atlas.beda((120, 80, 60, 255), (120 + atlas.AMBANG_BEDA, 80, 60, 255)))

    def test_mage_di_depan_meja_dipakai(self):
        self.assertTrue(atlas.beda((37, 99, 235, 255), (120, 80, 60, 255)))

    def test_mage_di_latar_kosong_dipakai(self):
        self.assertTrue(atlas.beda((37, 99, 235, 128), (0, 0, 0, 0)))


class TestTema(unittest.TestCase):
    def test_tema_pilihan_owner_pastel(self):
        self.assertEqual(atlas.TEMA_PILIHAN, "pastel")
        self.assertEqual(atlas.TEMA[atlas.TEMA_PILIHAN], "furniturebits_texture_alt_B.png")
