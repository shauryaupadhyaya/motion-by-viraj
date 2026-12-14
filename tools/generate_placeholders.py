#!/usr/bin/env python3
"""Draws the clearly-labelled PLACEHOLDER images the site ships with, so the layouts can be judged before real photos exist.

These are abstract graphics, not photographs. Every one says PLACEHOLDER on it. Delete them once real photos are in.

Needs Pillow (`pip install pillow`) and is only used to make these files. The website itself needs nothing installed.
Usage:  python3 tools/generate_placeholders.py
"""
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "images" / "placeholders"
ACCENT = {"football": (255, 45, 135), "basketball": (255, 45, 135), "volleyball": (255, 45, 135),
          "hero": (255, 255, 255), "about": (255, 255, 255)}
# width x height of the large version, in the order the photos appear in content/config.js
SHAPES = {
    "football":   [(1600, 1067), (1280, 1600), (1600, 1067), (1500, 1500), (1067, 1600), (1600, 900), (1280, 1600), (1600, 1067)],
    "basketball": [(1280, 1600), (1600, 1067), (1067, 1600), (1600, 1067), (1500, 1500), (1280, 1600), (1600, 900), (1600, 1067)],
    "volleyball": [(1600, 1067), (1280, 1600), (1600, 900), (1067, 1600), (1600, 1067), (1500, 1500), (1280, 1600), (1600, 1067)],
}
FONTS = ["/System/Library/Fonts/Supplemental/Impact.ttf", "/System/Library/Fonts/Helvetica.ttc"]


def font(size):
    for path in FONTS:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw(name, label, accent, size, seed):
    w, h = size
    rnd = random.Random(seed)
    img = Image.new("RGB", size, (2, 9, 48))
    d = ImageDraw.Draw(img, "RGBA")
    # soft accent glow so parallax and overlaps are easy to see
    for i in range(14, 0, -1):
        r = int(min(w, h) * (0.15 + i * 0.045))
        cx, cy = int(w * rnd.uniform(0.3, 0.7)), int(h * rnd.uniform(0.3, 0.6))
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=accent + (5,))
    # diagonal speed streaks
    for _ in range(26):
        x = rnd.randint(-w // 2, w)
        y = rnd.randint(0, h)
        length = rnd.randint(w // 5, w // 2)
        thick = rnd.choice([2, 3, 4, 8, 14])
        alpha = rnd.choice([35, 55, 90, 140])
        d.line((x, y, x + length, y - int(length * 0.42)), fill=accent + (alpha,), width=thick)
    # crop marks and frame
    m, c = int(min(w, h) * 0.05), int(min(w, h) * 0.07)
    for (x, y, sx, sy) in ((m, m, 1, 1), (w - m, m, -1, 1), (m, h - m, 1, -1), (w - m, h - m, -1, -1)):
        d.line((x, y, x + sx * c, y), fill=(255, 255, 255, 170), width=3)
        d.line((x, y, x, y + sy * c), fill=(255, 255, 255, 170), width=3)
    # labels
    big, mid, small = font(int(min(w, h) * 0.105)), font(int(min(w, h) * 0.055)), font(int(min(w, h) * 0.034))
    d.text((w // 2, int(h * 0.44)), "PLACEHOLDER", font=big, fill=(255, 255, 255, 235), anchor="mm")
    d.text((w // 2, int(h * 0.56)), label.upper(), font=mid, fill=accent + (255,), anchor="mm")
    d.text((w // 2, int(h * 0.66)), "Replace with your own photo", font=small, fill=(255, 255, 255, 180), anchor="mm")
    d.text((w // 2, int(h * 0.71)), f"{w} x {h}", font=small, fill=(255, 255, 255, 110), anchor="mm")
    img.save(OUT / f"{name}.jpg", quality=80, optimize=True, progressive=True)
    for width, q in ((800, 78), (1200, 80)):
        mid_w = min(width, w)
        img.resize((mid_w, round(mid_w * h / w)), Image.LANCZOS).save(OUT / f"{name}-{width}.jpg", quality=q, optimize=True, progressive=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for sport, shapes in SHAPES.items():
        for i, size in enumerate(shapes, 1):
            draw(f"{sport}-{i:02d}", f"{sport} {i:02d}", ACCENT[sport], size, sum(map(ord, sport)) * 31 + i)
    draw("hero", "Hero photo", ACCENT["hero"], (1600, 1067), 7)
    draw("about-portrait", "Portrait of Viraj", ACCENT["about"], (1280, 1600), 11)
    # social preview card: brand artwork, not a photo
    card = Image.new("RGB", (1200, 630), (10, 10, 10))
    d = ImageDraw.Draw(card)
    d.text((600, 270), "MOTION", font=font(260), fill=(70, 70, 70), anchor="mm")
    d.text((600, 450), "BY VIRAJ  ·  SPORTS PHOTOGRAPHY  ·  SINGAPORE", font=font(34), fill=(235, 235, 235), anchor="mm")
    d.text((600, 560), "Placeholder social card: replace with a photo you have permission to use", font=font(22), fill=(120, 120, 120), anchor="mm")
    card.save(OUT.parent.parent / "img" / "og-card.jpg", quality=84, optimize=True)
    print(f"Wrote {len(list(OUT.glob('*.jpg')))} placeholder files to {OUT}")


if __name__ == "__main__":
    main()
