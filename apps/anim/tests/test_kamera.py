import math
import unittest

from scripts import kamera


class TestKamera(unittest.TestCase):
    # Angka sama persis dengan test Vitest apps/web/src/kantor/proyeksi.test.ts
    def test_ke_layar_lantai(self):
        x, y = kamera.ke_layar(1, 1, 0, 128)
        self.assertAlmostEqual(x, 128, places=3)
        self.assertAlmostEqual(y, 100.8654, places=3)

    def test_ke_layar_tinggi(self):
        _, y = kamera.ke_layar(0, 0, 1, 128)
        self.assertAlmostEqual(y, -78.8046, places=3)

    def test_tinggi_petak(self):
        self.assertAlmostEqual(kamera.tinggi_petak(128), 128 * math.sin(math.radians(52)), places=6)

    def test_rotasi_kamera_menunduk_52(self):
        # Kamera Blender: rotasi X = 90° − 52° = 38° (0° = menghadap ke bawah)
        rx, ry, rz = kamera.rotasi_kamera_derajat(azimuth=0)
        self.assertAlmostEqual(rx, 38)
        self.assertEqual((ry, rz), (0, 0))

    def test_rotasi_kamera_serong(self):
        self.assertEqual(kamera.rotasi_kamera_derajat(azimuth=40)[2], 40)

    def test_ortho_scale(self):
        # frame 256 px, 128 px per petak, 1 petak = 1 satuan Blender → 2 satuan lebar
        self.assertAlmostEqual(kamera.ortho_scale(256, 128), 2.0)

    def test_blender_ke_petak(self):
        # Blender: −Y = ke arah kamera; petak y bertambah ke arah kamera
        self.assertEqual(kamera.blender_ke_petak(2.0, -4.0, 1.0), (2.0, 4.0, 1.0))

    def test_jangkar_titik_lantai_di_gambar(self):
        # Kamera mengarah ke (0, 0.3, 0.6) Blender, gambar 512 px; titik kaki (0,0,0) → 77,54 px di bawah tengah
        jx, jy = kamera.jangkar((0, 0.3, 0.6), (0, 0, 0), 512, 512)
        self.assertAlmostEqual(jx, 0.5)
        self.assertAlmostEqual(jy, 0.651450, places=5)


if __name__ == "__main__":
    unittest.main()
