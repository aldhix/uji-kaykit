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
        self.assertIn("berpikir · serong", html)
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
