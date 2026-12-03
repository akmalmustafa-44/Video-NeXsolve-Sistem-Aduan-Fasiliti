"""Muat turun semua aset NeXsolve daripada folder Google Drive ke public/assets/.

Senarai fail diambil melalui gdown, kemudian setiap fail dimuat turun terus
daripada drive.usercontent.google.com. Cara ini tidak bergantung pada hos
muat turun dinamik (*.googleusercontent.com) dan berfungsi untuk fail video besar.
"""
import os
import shutil
import sys
import time
import urllib.request
from pathlib import Path

import gdown

DRIVE_URL = os.environ.get(
    "GDRIVE_URL",
    "https://drive.google.com/drive/folders/1SK582JUt8eDUWpr6uTrBn3GS1LXrBi-p?usp=drive_link",
)
DIRECT_URL = "https://drive.usercontent.google.com/download?id={id}&export=download&confirm=t"


def fetch(file_id: str, dest: Path, retries: int = 4) -> None:
    tmp = dest.with_suffix(dest.suffix + ".part")
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(
                DIRECT_URL.format(id=file_id), headers={"User-Agent": "Mozilla/5.0"}
            )
            with urllib.request.urlopen(req, timeout=120) as resp, open(tmp, "wb") as out:
                ctype = resp.headers.get("Content-Type", "")
                if "text/html" in ctype:
                    raise RuntimeError("Google Drive memulangkan halaman HTML, bukan fail")
                shutil.copyfileobj(resp, out, length=1024 * 1024)
            tmp.replace(dest)
            return
        except Exception as exc:  # noqa: BLE001
            if attempt == retries:
                raise
            wait = 2 ** attempt
            print(f"    ! Cubaan {attempt} gagal ({exc}); cuba semula dalam {wait}s")
            time.sleep(wait)


def main() -> int:
    out_dir = Path(sys.argv[1] if len(sys.argv) > 1 else "public/assets").resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    print("Mendapatkan senarai fail daripada Google Drive...")
    files = gdown.download_folder(DRIVE_URL, output=str(out_dir), skip_download=True, quiet=True)
    if not files:
        print("Tiada fail ditemui dalam folder Google Drive.")
        return 1

    for i, f in enumerate(files, start=1):
        # Ratakan struktur folder: semua fail terus ke public/assets/
        dest = out_dir / Path(f.path).name
        if dest.exists() and dest.stat().st_size > 0:
            print(f"  [{i:02d}/{len(files)}] ✓ Sudah ada: {dest.name}")
            continue
        print(f"  [{i:02d}/{len(files)}] ↓ {dest.name}")
        fetch(f.id, dest)

    print(f"Selesai: {len(files)} fail di {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
