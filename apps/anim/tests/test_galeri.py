import tempfile
import unittest
from pathlib import Path

from scripts import galeri


class TestGaleri(unittest.TestCase):
    def test_kartu_berlabel_dan_tanda(self):
        waktu = {"mengetik": {"detik": 9.7, "ok": True, "kapan": "2026-12-10 17:57"}}
        html = galeri.buat_html(waktu, {"mengetik_depan.gif", "mengetik_serong.gif"}, ["mengetik", "diam"])
        self.assertIn("mengetik · depan", html)
        self.assertIn("9.7 detik", html)
        self.assertIn("✓", html)
        self.assertIn("diam · depan", html)  # belum dirender → ✗
        self.assertIn("✗", html)

    def test_galeri_tanpa_jalan_dan_duduk(self):
        html = galeri.buat_html({}, {"jalan_depan.gif", "duduk_depan.gif"}, galeri.GERAKAN)
        self.assertIn("berpikir · depan", html)
        self.assertNotIn("jalan", html)
        self.assertNotIn("duduk ·", html)

    def test_semua_gerakan_bawaan(self):
        self.assertEqual(galeri.GERAKAN[-1], "selebrasi")

    def test_tulis_berkas(self):
        with tempfile.TemporaryDirectory() as d:
            out = Path(d)
            (out / "gif").mkdir()
            (out / "gif" / "diam_depan.gif").write_bytes(b"GIF89a")
            galeri.tulis(out)
            self.assertIn("gif/diam_depan.gif", (out / "galeri.html").read_text())
            galeri.tulis(out)  # jalan ulang menimpa, tidak error

    def test_pilihan_tema_berdampingan(self):
        with tempfile.TemporaryDirectory() as d:
            out = Path(d)
            (out / "tema").mkdir()
            for t in ("cerah", "pastel"):
                (out / "tema" / f"tema_{t}.png").write_bytes(b"\x89PNG")
            galeri.tulis(out)
            html = (out / "galeri.html").read_text()
            self.assertIn("Pilihan tema", html)
            self.assertLess(html.index("tema/tema_cerah.png"), html.index("tema/tema_pastel.png"))
            self.assertIn("furniturebits_texture_alt_A.png", html)
            self.assertIn("furniturebits_texture_alt_B.png", html)

    def test_tanpa_folder_tema_tidak_ada_bagian_tema(self):
        self.assertNotIn("Pilihan tema", galeri.buat_html({}, set(), ["diam"]))
