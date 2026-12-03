"""Muat turun aset & rakaman NeXsolve daripada folder Google Drive "Claude Code Hyperframe".

    pip install gdown
    python fetch_assets.py

- 24 imej          -> assets/  (nama asal dikekalkan)
- Video_3.mp4      -> footage/video_3.mp4  (rakaman dron Menara SSM Perak)
- Video_1.mp4      -> footage/video_2.mp4  (B-roll: borang manual 00:25-00:44,
                                            sumbang saran Resolve-X 00:52-01:08)
- Video_2.mp4 di Drive ialah draf render 2 minit yang lama -> tidak dimuat turun.

Fail yang sudah wujud (saiz > 0) dilangkau.
"""
import os
import shutil
import sys
import tempfile
import urllib.request
from pathlib import Path

import gdown

ROOT = Path(__file__).resolve().parent
DRIVE_URL = os.getenv(
    "GDRIVE_URL", "https://drive.google.com/drive/folders/1SK582JUt8eDUWpr6uTrBn3GS1LXrBi-p"
)
DIRECT_URL = "https://drive.usercontent.google.com/download?id={id}&export=download&confirm=t"

VIDEO_MAP = {
    "Video_3.mp4": ROOT / "footage" / "video_3.mp4",
    "Video_1.mp4": ROOT / "footage" / "video_2.mp4",
    "Video_2.mp4": None,  # draf 2 minit lama
}


def download(file_id: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_name(dest.name + ".part")
    req = urllib.request.Request(DIRECT_URL.format(id=file_id), headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=300) as resp, open(tmp, "wb") as out:
        if "text/html" in resp.headers.get("Content-Type", ""):
            raise RuntimeError(f"Google Drive memulangkan HTML, bukan fail: {dest.name}")
        shutil.copyfileobj(resp, out, 1 << 20)
    tmp.replace(dest)


def main() -> int:
    with tempfile.TemporaryDirectory() as listing_dir:
        files = gdown.download_folder(DRIVE_URL, output=listing_dir, skip_download=True, quiet=True)
    if not files:
        print("Tiada fail ditemui dalam folder Google Drive.")
        return 1
    for f in files:
        name = Path(f.path).name
        dest = VIDEO_MAP[name] if name in VIDEO_MAP else ROOT / "assets" / name
        if dest is None:
            print(f"  - langkau   {name}")
            continue
        if dest.exists() and dest.stat().st_size > 0:
            print(f"  ✓ sudah ada {dest.relative_to(ROOT)}")
            continue
        print(f"  ↓ {name} -> {dest.relative_to(ROOT)}")
        download(f.id, dest)
    print("Selesai.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
