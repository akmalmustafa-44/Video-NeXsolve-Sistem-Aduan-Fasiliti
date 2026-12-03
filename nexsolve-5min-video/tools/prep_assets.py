"""Resolve the 24 source assets (case-insensitive, any image ext) and emit
trimmed, web-ready copies + a JSON manifest for the composition.

Usage: python3 tools/prep_assets.py   (dari folder nexsolve-5min-video)
"""
import json, os, re, sys
from PIL import Image, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets")
OUT = os.path.join(ROOT, "cache", "img")
EXTS = (".png", ".jpg", ".jpeg", ".webp")

# key -> (expected basename, trim mode)
WANTED = {
    "bangunan":        ("Bangunan SSM Perak", None),
    "bangunan1":       ("Bangunan SSM Perak 1", None),
    "logoNexsolve":    ("Logo Nexsolve (Transparent)", "alpha"),
    "logoResolvex":    ("LOGO RESOLVE X (TEAM)", "alpha"),
    "loading":         ("Loading System Aduan", None),
    "homepage":        ("Homepage Borang Aduan System NeXsolve", None),
    "s1Agensi":        ("1. Nama Agensi", "white"),
    "s2Lokasi":        ("2. Lokasi Kerosakan", "white"),
    "s3Kategori":      ("3. Kategori Kerosakan", "white"),
    "s4Ringkasan":     ("4. Ringkasan Isu", "white"),
    "s5Telefon":       ("4. Nombor Telefon Pengadu", "white"),
    "s6Emel":          ("6. Alamat emel Pengadu", "white"),
    "pdpa":            ("PDPA ACT 2010 Shinjuru", "white"),
    "login":           ("Login User ID", None),
    "dashboard":       ("Admin Dashboard NeXsolve", None),
    "progress":        ("Progress Flow Status Aduan", "white"),
    "agih":            ("Agih Tugasan ke Juruteknik", "white"),
    "agihSla":         ("Agih Tugasan ke Juruteknik (Identify SLA)", "white"),
    "bukti":           ("Bukti Pembaikan Facilities Management", "white"),
    "kelulusan":       ("Kelulusan Penutupan Kes", "white"),
    "cetak":           ("Cetak Borang Aduan", "white"),
    "csi":             ("Laporan Analisis Indeks Kepuasan Pelanggan (CSI)", "white"),
    "excel1":          ("Excel File 1st Tab", "white"),
    "excel2":          ("Excel File 2nd Tab Rekod Senarai Aduan Kerosakan Penuh", "white"),
}

# post-trim crops (in trimmed-image pixels) to drop empty spreadsheet columns
EXTRA_CROP = {"excel1": (0, 0, 912, 668)}

def norm(s):
    return re.sub(r"\s+", " ", s).strip().lower()

files = {}
for f in os.listdir(SRC):
    base, ext = os.path.splitext(f)
    if ext.lower() in EXTS:
        files[norm(base)] = f

os.makedirs(OUT, exist_ok=True)
manifest, missing = {}, []
for key, (name, trim) in WANTED.items():
    f = files.get(norm(name))
    if not f:
        missing.append(name); continue
    im = Image.open(os.path.join(SRC, f))
    im.load()
    if trim == "alpha":
        im = im.convert("RGBA")
        bb = im.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox()
    elif trim == "white":
        rgb = im.convert("RGB")
        d = ImageChops.difference(rgb, Image.new("RGB", rgb.size, (255, 255, 255)))
        bb = d.convert("L").point(lambda v: 255 if v > 12 else 0).getbbox()
    else:
        bb = None
    if bb:
        pad = 6
        bb = (max(0, bb[0] - pad), max(0, bb[1] - pad),
              min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))
        im = im.crop(bb)
    if key in EXTRA_CROP:
        im = im.crop(EXTRA_CROP[key])
    if trim == "white":  # make sure no transparent corners remain
        im = im.convert("RGB")
    is_photo = key.startswith("bangunan")
    out_name = key + (".jpg" if is_photo else ".png")
    if is_photo:
        im.convert("RGB").save(os.path.join(OUT, out_name), quality=92)
    else:
        if trim == "alpha" and max(im.size) > 1400:
            im.thumbnail((1400, 1400), Image.LANCZOS)
        im.save(os.path.join(OUT, out_name), optimize=True)
    manifest[key] = {"src": f, "file": "cache/img/" + out_name, "w": im.width, "h": im.height}

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)
print(f"resolved {len(manifest)}/{len(WANTED)}")
for k, v in manifest.items():
    print(f"  OK  {v['w']:>4}x{v['h']:<4} {k:13} <- {v['src']}")
if missing:
    print("MISSING:", missing); sys.exit(1)
