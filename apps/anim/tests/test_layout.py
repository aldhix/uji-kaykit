import copy
import json
import unittest
from pathlib import Path

from scripts import layout

CONTOH = {
    "tema": "pastel",
    "meja": {"model": "desk_large", "posisi": [0, 0, 0], "putar": 180},
    "kursi": {"model": "chair_desk_B", "posisi": [0, 0.85, 0], "putar": 0},
    "props": [
        {"nama": "monitor_kiri", "model": "monitor", "posisi": [0.8, -0.4, 1.0], "putar": 180},
        {"nama": "monitor_kanan", "model": "monitor", "posisi": [-0.8, -0.4, 1.0], "putar": 180},
        {"nama": "keyboard", "model": "keyboard", "posisi": [0, 0.45, 1.02], "putar": 180},
    ],
}


def ubah(fn):
    data = copy.deepcopy(CONTOH)
    fn(data)
    return data


class TestBacaLayout(unittest.TestCase):
    def test_valid(self):
        hasil = layout.baca_layout(CONTOH)
        self.assertEqual(hasil["tema"], "pastel")
        self.assertEqual(hasil["tekstur"], "furniturebits_texture_alt_B.png")
        self.assertEqual([p["nama"] for p in hasil["props"]], ["monitor_kiri", "monitor_kanan", "keyboard"])

    def test_tema_asing_ditolak(self):
        with self.assertRaisesRegex(ValueError, "tema"):
            layout.baca_layout(ubah(lambda d: d.update(tema="neon")))

    def test_model_tidak_dikenal_ditolak(self):
        with self.assertRaisesRegex(ValueError, "monitorr"):
            layout.baca_layout(ubah(lambda d: d["props"][0].update(model="monitorr")))

    def test_posisi_bukan_3_angka_ditolak(self):
        with self.assertRaisesRegex(ValueError, "posisi"):
            layout.baca_layout(ubah(lambda d: d["props"][0].update(posisi=[1, 2])))

    def test_nama_ganda_ditolak(self):
        with self.assertRaisesRegex(ValueError, "keyboard"):
            layout.baca_layout(ubah(lambda d: d["props"][0].update(nama="keyboard")))

    def test_nama_wajib_glb_harus_ada(self):
        with self.assertRaisesRegex(ValueError, "keyboard"):
            layout.baca_layout(ubah(lambda d: d["props"][2].update(nama="papan_ketik")))

    def test_kursi_diputar_ditolak(self):
        with self.assertRaisesRegex(ValueError, "kursi"):
            layout.baca_layout(ubah(lambda d: d["kursi"].update(putar=90)))

    def test_meja_wajib_ada(self):
        with self.assertRaisesRegex(ValueError, "meja"):
            layout.baca_layout(ubah(lambda d: d.pop("meja")))

    def test_semua_tema_punya_tekstur(self):
        self.assertEqual(set(layout.TEMA), {"bawaan", "cerah", "pastel", "abu"})

    def test_file_layout_proyek_valid(self):
        p = Path(__file__).resolve().parents[1] / "data" / "desk-layout.json"
        hasil = layout.baca_layout(json.loads(p.read_text()))
        self.assertEqual(hasil["tema"], "pastel")
        self.assertEqual(hasil["meja"]["model"], "desk_large")


class TestMasalahUkur(unittest.TestCase):
    def test_dalam_batas_tanpa_masalah(self):
        self.assertEqual(layout.masalah_ukur(0.05, {"monitor_kiri": 22.0, "monitor_kanan": 0.0}), [])

    def test_lewat_batas_dilaporkan(self):
        hasil = layout.masalah_ukur(0.2, {"monitor_kiri": 30.0, "monitor_kanan": 0.0})
        self.assertEqual(len(hasil), 2)
        self.assertIn("tangan", hasil[0])
        self.assertIn("monitor_kiri tertutup kepala 30%", hasil[1])

    def test_tanpa_monitor_dilaporkan(self):
        self.assertEqual(layout.masalah_ukur(0.05, {}), ["layout tanpa monitor"])


class TestPersenTertutup(unittest.TestCase):
    def test_tidak_bersinggungan(self):
        self.assertEqual(layout.persen_tertutup((0, 0, 1, 1), (2, 2, 3, 3)), 0)

    def test_setengah(self):
        self.assertAlmostEqual(layout.persen_tertutup((0, 0, 1, 2), (0, 0, 2, 2)), 50)

    def test_penuh(self):
        self.assertAlmostEqual(layout.persen_tertutup((-1, -1, 5, 5), (0, 0, 2, 2)), 100)


if __name__ == "__main__":
    unittest.main()
