#!/usr/bin/env python3
"""Measure local word counts (same formula as checks/sitefetch) for all web pages."""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "checks"))
from sitefetch import parse, word_count

WEB = Path(__file__).resolve().parents[1] / "web"
rows = []
for f in sorted(WEB.rglob("*.html")):
    p = parse(f.read_text(encoding="utf-8"))
    wc, latin, cjk = word_count(p.text)
    rows.append((wc, str(f.relative_to(WEB)), p.h1[0][:30] if p.h1 else "-"))
rows.sort()
thin = [r for r in rows if r[0] < 650]
print(f"total={len(rows)} thin<650: {len(thin)}")
for wc, path, h1 in thin:
    print(f"{wc:5d}  {path:45s} H1={h1}")
