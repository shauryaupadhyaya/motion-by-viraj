#!/usr/bin/env python3
"""Turn your original photos into website-ready files and print the lines to paste into content/config.js.

    python3 tools/prepare_photos.py ~/Pictures/football-originals --sport football

What it does for every .jpg/.jpeg/.png/.heic in that folder:
  * makes a LARGE file (longest side 2000 px)  ->  images/<sport>/<sport>-<name>.jpg
  * makes a MEDIUM file (1200 px wide)         ->  images/<sport>/<sport>-<name>-1200.jpg
  * makes a SMALL file (800 px wide)           ->  images/<sport>/<sport>-<name>-800.jpg   (small screens load this one)
  * REMOVES hidden camera data (including GPS location) from all three
  * prints the entries for the config, with the right width and height

Your ORIGINALS are never touched or copied into the website. Keep them outside the site folder.
You still write the alt text yourself: a plain-English description of what is in the photo.

Needs Pillow. One-time setup:
    python3 -m venv ~/motion-venv && ~/motion-venv/bin/pip install pillow
then run this script with  ~/motion-venv/bin/python  instead of  python3.
"""
import argparse
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("This helper needs Pillow. One-time setup:  python3 -m venv ~/motion-venv && ~/motion-venv/bin/pip install pillow\nThen run it with ~/motion-venv/bin/python tools/prepare_photos.py ...")

SITE = Path(__file__).resolve().parent.parent / "public"
LARGE_LONG_EDGE, MID_WIDTH, SMALL_WIDTH, QUALITY = 2000, 1200, 800, 82
EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "photo"


def save(img, path, quality):
    """Saved from raw pixels only, so no EXIF, GPS or camera data is carried over."""
    rgb = img.convert("RGB")
    clean = Image.frombytes("RGB", rgb.size, rgb.tobytes())
    clean.save(path, "JPEG", quality=quality, optimize=True, progressive=True)


def process(src, sport, out_dir):
    img = ImageOps.exif_transpose(Image.open(src))      # honour the camera's rotation, then forget the metadata
    w, h = img.size
    scale = min(1.0, LARGE_LONG_EDGE / max(w, h))
    large = img.resize((round(w * scale), round(h * scale)), Image.LANCZOS) if scale < 1 else img
    base = f"{sport}-{slug(src.stem)}"
    save(large, out_dir / f"{base}.jpg", QUALITY)
    for width, q in ((MID_WIDTH, QUALITY - 2), (SMALL_WIDTH, QUALITY - 4)):
        w2 = min(width, large.width)
        save(large.resize((w2, round(large.height * w2 / large.width)), Image.LANCZOS), out_dir / f"{base}-{width}.jpg", q)
    return base, large.size


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", type=Path, help="folder with your original photos")
    ap.add_argument("--sport", required=True, choices=["football", "basketball", "volleyball"])
    args = ap.parse_args()
    if not args.folder.is_dir():
        sys.exit(f"Not a folder: {args.folder}")
    files = sorted(p for p in args.folder.iterdir() if p.suffix.lower() in EXTS and not p.name.startswith("."))
    if not files:
        sys.exit("No .jpg / .png / .webp photos found in that folder.")
    out_dir = SITE / "assets" / "photos" / args.sport
    out_dir.mkdir(parents=True, exist_ok=True)

    lines = []
    for src in files:
        base, (w, h) = process(src, args.sport, out_dir)
        rel = f"images/{args.sport}/{base}.jpg"
        lines.append(f'        {{ src: "{rel}", alt: "TODO: describe this photo", w: {w}, h: {h} }},')
        print(f"  {src.name}  ->  {rel}  ({w}x{h})")

    print("\nPaste these lines inside the photos: [ ... ] list for", args.sport, "in content/config.js")
    print("(replace the placeholder lines, and change every TODO alt text to a real description):\n")
    print("\n".join(lines))
    print("\nTip: add  featured: true  to the four photos you want in the big layout on the home page.")


if __name__ == "__main__":
    main()
