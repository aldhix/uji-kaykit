"""Ekstrak ZIP KayKit ke assets/kaykit/ekstrak/ (sekali saja; jalan ulang dilewati)."""
import sys
import zipfile
from pathlib import Path

PENANDA = ".selesai-{nama}"


def ekstrak_zip(zip_path: Path, tujuan: Path) -> bool:
    """Kembalikan True bila diekstrak, False bila sudah pernah (dilewati)."""
    tujuan.mkdir(parents=True, exist_ok=True)
    penanda = tujuan / PENANDA.format(nama=zip_path.stem)
    if penanda.exists():
        return False
    akar = tujuan.resolve()
    with zipfile.ZipFile(zip_path) as z:
        for nama in z.namelist():
            if not (akar / nama).resolve().is_relative_to(akar):
                raise ValueError(f"path tidak aman di {zip_path.name}: {nama}")
        z.extractall(tujuan)
    penanda.touch()
    return True


def main(folder_zip: str) -> None:
    folder = Path(folder_zip)
    for z in sorted(folder.glob("*.zip")):
        hasil = ekstrak_zip(z, folder / "ekstrak")
        print(("diekstrak: " if hasil else "sudah ada, dilewati: ") + z.name)


if __name__ == "__main__":
    main(sys.argv[1])
