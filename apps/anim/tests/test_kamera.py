import unittest

from scripts import kamera


class TestKamera(unittest.TestCase):
    # Angka sama persis dengan test Vitest apps/web/src/kantor/proyeksi.test.ts (L = 512)
    def test_ke_layar_titik_contoh(self):
        contoh = {(0, 0, 0): (0, 0), (1, 0, 0): (362.0387, 207.6569), (0, 1, 0): (-362.0387, 207.6569),
                  (0, 0, 1): (0, -419.4058), (2, -1, 0.5): (1086.116, -2.0461)}
        for (x, y, z), (lx, ly) in contoh.items():
            hx, hy = kamera.ke_layar(x, y, z, 512)
            self.assertAlmostEqual(hx, lx, places=3)
            self.assertAlmostEqual(hy, ly, places=3)

    def test_rotasi_kamera_55_45(self):
        self.assertEqual(kamera.rotasi_kamera_derajat(), (55, 0, 45))

    def test_ortho_scale(self):
        # sisi terpanjang 1280 px, 512 px per petak, 1 petak = 1 satuan Blender → 2,5 satuan
        self.assertAlmostEqual(kamera.ortho_scale(1024, 1280, 512), 2.5)

    def test_blender_ke_petak(self):
        # Blender: −Y = ke arah kamera; petak y bertambah ke arah kamera
        self.assertEqual(kamera.blender_ke_petak(2.0, -4.0, 1.0), (2.0, 4.0, 1.0))

    def test_jangkar_titik_target_di_tengah(self):
        jx, jy = kamera.jangkar((1, -2, 0.5), (1, -2, 0.5), 1024, 1280)
        self.assertAlmostEqual(jx, 0.5)
        self.assertAlmostEqual(jy, 0.5)

    def test_jangkar_titik_lantai_di_bawah_target(self):
        # Target 1 satuan di atas titik lantai → titik lantai 419,4 px (L 512) di bawah tengah gambar
        jx, jy = kamera.jangkar((0, 0, 1), (0, 0, 0), 1024, 1280)
        self.assertAlmostEqual(jx, 0.5)
        self.assertAlmostEqual(jy, (640 + 419.4058) / 1280, places=5)

    def test_jangkar_cocok_proyeksi_blender(self):
        # Titik lantai di depan-kanan target (Blender +X) → kanan bawah di gambar
        jx, jy = kamera.jangkar((0, 0, 0), (1, 0, 0), 1024, 1280)
        self.assertGreater(jx, 0.5)
        self.assertGreater(jy, 0.5)


if __name__ == "__main__":
    unittest.main()
