import unittest

from scripts import pose

CONTOH = {
    "dasar": "Sit_Chair_Idle",
    "frame": 8,
    "fps": 10,
    "kunci": [
        {"frame": 0, "tulang": {"lowerarm.l": [10, 0, 0]}},
        {"frame": 4, "tulang": {"lowerarm.l": [-10, 0, 0], "hand.r": [0, 0, 20]}},
    ],
}


class TestBacaPose(unittest.TestCase):
    def test_valid(self):
        p = pose.baca_pose(CONTOH)
        self.assertEqual(p["dasar"], "Sit_Chair_Idle")
        self.assertEqual(p["frame"], 8)

    def test_tanpa_kunci_ditolak(self):
        with self.assertRaises(ValueError):
            pose.baca_pose({**CONTOH, "kunci": []})

    def test_frame_kunci_di_luar_rentang_ditolak(self):
        with self.assertRaises(ValueError):
            pose.baca_pose({**CONTOH, "kunci": [{"frame": 8, "tulang": {}}]})

    def test_rotasi_bukan_3_angka_ditolak(self):
        with self.assertRaises(ValueError):
            pose.baca_pose({**CONTOH, "kunci": [{"frame": 0, "tulang": {"hand.l": [1, 2]}}]})

    def test_tulang_tidak_dikenal_ditolak(self):
        with self.assertRaises(ValueError):
            pose.baca_pose({**CONTOH, "kunci": [{"frame": 0, "tulang": {"ekor": [1, 2, 3]}}]})


class TestNilaiDi(unittest.TestCase):
    def setUp(self):
        self.p = pose.baca_pose(CONTOH)

    def test_tepat_di_kunci(self):
        self.assertEqual(pose.nilai_di(self.p, 0)["lowerarm.l"], (10, 0, 0))

    def test_tengah_dua_kunci(self):
        self.assertEqual(pose.nilai_di(self.p, 2)["lowerarm.l"], (0, 0, 0))

    def test_berulang_kembali_ke_kunci_pertama(self):
        # frame 6 = tengah antara kunci 4 dan kunci 0 berikutnya (frame 8)
        self.assertEqual(pose.nilai_di(self.p, 6)["lowerarm.l"], (0, 0, 0))

    def test_tulang_yang_tidak_ada_di_kunci_dianggap_nol(self):
        self.assertEqual(pose.nilai_di(self.p, 0)["hand.r"], (0, 0, 0))
        self.assertEqual(pose.nilai_di(self.p, 2)["hand.r"], (0, 0, 10))


class TestBerkasPose(unittest.TestCase):
    """Semua anim/*.json pose F01–F02 terbaca dan memakai klip dasar Sit_Chair_Idle."""

    def test_berkas_pose_valid(self):
        import json
        from pathlib import Path
        folder = Path(__file__).resolve().parents[1] / "anim"
        for nama in ["mengetik", "berpikir", "angkat_tangan", "selebrasi"]:
            with self.subTest(nama=nama):
                data = pose.baca_pose(json.loads((folder / f"{nama}.json").read_text()))
                self.assertEqual(data["dasar"], "Sit_Chair_Idle")
                self.assertEqual(data["frame"], 8)
