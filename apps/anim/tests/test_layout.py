import copy
import json
import unittest
from pathlib import Path

from scripts import layout

CONTOH = {
    "tema": "pastel",
    "karakter": "knight",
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


class TestKarakter(unittest.TestCase):
    def test_knight_helm_dipakai_jubah_dibuang_warna_asli(self):
        k = layout.baca_layout(CONTOH)["karakter"]
        self.assertEqual(k["nama"], "knight")
        self.assertEqual(k["file"], "Knight.glb")
        self.assertIn("Cape", k["buang"])
        self.assertNotIn("Helmet", k["buang"])
        self.assertIsNone(k["baju"])

    def test_mage_tanpa_topi_baju_biru(self):
        k = layout.baca_layout(ubah(lambda d: d.update(karakter="mage")))["karakter"]
        self.assertEqual(k["file"], "Mage.glb")
        self.assertIn("Hat", k["buang"])
        self.assertIn("Cape", k["buang"])
        self.assertEqual(k["baju"], "#2563EB")

    def test_karakter_asing_ditolak_dengan_daftar_pilihan(self):
        with self.assertRaisesRegex(ValueError, "ninja.*mage, knight"):
            layout.baca_layout(ubah(lambda d: d.update(karakter="ninja")))

    def test_karakter_wajib_ada(self):
        with self.assertRaisesRegex(ValueError, "karakter"):
            layout.baca_layout(ubah(lambda d: d.pop("karakter")))

    def test_file_layout_proyek_memakai_knight(self):
        p = Path(__file__).resolve().parents[1] / "data" / "desk-layout.json"
        self.assertEqual(layout.baca_layout(json.loads(p.read_text()))["karakter"]["nama"], "knight")


class TestTembus(unittest.TestCase):
    KOTAK = (0, 0, 0, 1, 1, 1)

    def test_titik_di_dalam_dihitung(self):
        self.assertEqual(layout.hitung_tembus([(0.5, 0.5, 0.5), (2, 2, 2)], self.KOTAK), 1)

    def test_titik_di_tepi_toleransi_tidak_dihitung(self):
        self.assertEqual(layout.hitung_tembus([(0.005, 0.5, 0.5), (0.5, 0.5, 0.995)], self.KOTAK), 0)

    def test_lapisan_permukaan_meja(self):
        lapisan = layout.lapisan_atas((-1, -1, 0, 1, 1, 1.0))
        self.assertEqual(lapisan, (-1, -1, 1.0 - layout.TEBAL_PERMUKAAN, 1, 1, 1.0))
        self.assertEqual(layout.hitung_tembus([(0, 0, 0.5)], lapisan), 0)  # kaki di bawah meja boleh

    def test_masalah_tembus_menyebut_objek(self):
        hasil = layout.masalah_tembus({"monitor_kiri": 12, "desk_large": 0})
        self.assertEqual(len(hasil), 1)
        self.assertIn("monitor_kiri", hasil[0])
        self.assertIn("12", hasil[0])


class TestKursi(unittest.TestCase):
    def test_masuk_dudukan_sedalam_mage_boleh(self):
        self.assertEqual(layout.masalah_kursi("chair_desk_B", 0.086), [])

    def test_lebih_dalam_dari_batas_dilaporkan(self):
        hasil = layout.masalah_kursi("chair_desk_B", 0.15)
        self.assertEqual(len(hasil), 1)
        self.assertIn("chair_desk_B", hasil[0])
        self.assertIn("15 cm", hasil[0])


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
