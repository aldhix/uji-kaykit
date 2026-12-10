import tempfile
import unittest
from pathlib import Path

from scripts import galeri


class TestGaleri(unittest.TestCase):
    def test_kartu_berlabel_dan_tanda(self):
        waktu = {"jalan": {"detik": 9.7, "ok": True, "kapan": "2026-12-10 17:57"}}
        html = galeri.buat_html(waktu, {"jalan_depan.gif", "jalan_serong.gif"}, ["jalan", "duduk"])
        self.assertIn("jalan · depan", html)
        self.assertIn("9.7 detik", html)
        self.assertIn("✓", html)
        self.assertIn("duduk · depan", html)  # belum dirender → ✗
        self.assertIn("✗", html)

    def test_tulis_berkas(self):
        with tempfile.TemporaryDirectory() as d:
            out = Path(d)
            (out / "gif").mkdir()
            (out / "gif" / "jalan_depan.gif").write_bytes(b"GIF89a")
            galeri.tulis(out)
            self.assertIn("gif/jalan_depan.gif", (out / "galeri.html").read_text())
            galeri.tulis(out)  # jalan ulang menimpa, tidak error
