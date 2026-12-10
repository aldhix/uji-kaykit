"""out/galeri.html: semua GIF gerakan × arah, label, waktu render, ✓/✗. Buka: cd out && python3 -m http.server."""
import html
import json
import sys
from pathlib import Path

GERAKAN = ["jalan", "duduk", "mengetik"]
ARAH = ["depan", "serong"]


def buat_html(waktu: dict, gif: set[str], gerakan: list[str]) -> str:
    kartu = []
    for g in gerakan:
        w = waktu.get(g, {})
        for a in ARAH:
            nama = f"{g}_{a}.gif"
            ok = nama in gif and w.get("ok", False)
            gambar = f'<img src="gif/{nama}" alt="{g} {a}">' if nama in gif else "<p>Belum dirender</p>"
            info = f"{w['detik']} detik · {html.escape(w['kapan'])}" if w else "-"
            kartu.append(f'<figure>{gambar}<figcaption><b>{g} · {a}</b> {"✓" if ok else "✗"}<br>{info}</figcaption></figure>')
    return ("<!doctype html><meta charset=utf-8><title>Galeri uji KayKit</title>"
            "<style>body{font-family:sans-serif;margin:16px;background:#f3f4f6}"
            "main{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}"
            "figure{margin:0;background:#fff;border-radius:8px;padding:8px}img{width:100%}</style>"
            "<h1>Galeri uji KayKit (Mage)</h1><main>" + "".join(kartu) + "</main>")


def tulis(out: Path) -> Path:
    p_waktu = out / "waktu.json"
    waktu = json.loads(p_waktu.read_text()) if p_waktu.exists() else {}
    gif = {f.name for f in (out / "gif").glob("*.gif")} if (out / "gif").exists() else set()
    p = out / "galeri.html"
    p.write_text(buat_html(waktu, gif, GERAKAN))
    return p


if __name__ == "__main__":
    print(f"Galeri → {tulis(Path(sys.argv[1]))}")
