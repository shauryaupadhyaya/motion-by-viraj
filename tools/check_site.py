#!/usr/bin/env python3
"""Checks src/content/config.ts before you publish. Plain Python, nothing to install.

    python3 tools/check_site.py

Reports: photo files that are missing, photos missing their "-800" or "-1200" versions, alt text that is empty or still says
TODO or Placeholder, and photos that are still placeholders. Exit code 1 if something must be fixed.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "src" / "content" / "config.ts"
SITE = ROOT / "public"
config = CONFIG.read_text()
# ignore commented-out lines
code = "\n".join(l for l in config.splitlines() if not l.strip().startswith("//"))

problems, notes, placeholders = [], [], 0
photos = re.findall(r"\{\s*src:\s*\"([^\"]+)\"\s*,\s*alt:\s*\"([^\"]*)\"([^}]*)\}", code)
for src, alt, rest in photos:
    path = SITE / src
    if not path.exists():
        problems.append(f"MISSING FILE: {src}")
    elif "useSmallVersions: true" in code:
        for width in (800, 1200):
            extra = SITE / re.sub(r"(\.[a-z0-9]+)$", rf"-{width}\1", src, flags=re.I)
            if not extra.exists():
                problems.append(f"MISSING {width}px VERSION: {extra.name}")
    if not alt.strip():
        problems.append(f"EMPTY ALT TEXT: {src}")
    elif "todo" in alt.lower():
        problems.append(f"ALT TEXT STILL SAYS TODO: {src}")
    elif "placeholder" in alt.lower() or "placeholders/" in src:
        placeholders += 1

if "placeholder: true" in code:
    notes.append("the hero photo and/or the About portrait is still marked placeholder: true")
if "[Replace this paragraph" in code:
    notes.append("About page still has the [Replace this paragraph ...] prompt")
if "enabled: true" in code and re.search(r"items:\s*\[\s*(//[^\n]*\n\s*)*\]", code):
    problems.append("packages are switched on (enabled: true) but have no items")

if placeholders:
    notes.insert(0, f"{placeholders} photos are still placeholders (images/placeholders/). Replace them with real photos.")
print(f"Checked {len(photos)} photos in {CONFIG.relative_to(ROOT)}")
for n in notes:
    print("  to do   :", n)
for p in problems:
    print("  PROBLEM :", p)
if problems:
    sys.exit(1)
print("No blocking problems." + (" Placeholders above still need replacing before launch." if notes else " Looks ready."))
