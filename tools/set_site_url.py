#!/usr/bin/env python3
"""Replace the provisional Insight221 Netlify URL in SEO files.
Usage:
  python tools/set_site_url.py https://your-final-domain.example
"""
from pathlib import Path
import re
import sys

if len(sys.argv) != 2 or not re.match(r"^https://[^/]+$", sys.argv[1].rstrip('/')):
    raise SystemExit("Usage: python tools/set_site_url.py https://your-final-domain.example")

new = sys.argv[1].rstrip('/')
root = Path(__file__).resolve().parents[1]
old = "https://insight221.netlify.app"
for path in [root / "index.html", root / "merci.html", root / "404.html", root / "robots.txt", root / "sitemap.xml", root / "assets" / "site-config.js", *(root / "articles").glob("*.html")]:
    text = path.read_text(encoding="utf-8")
    path.write_text(text.replace(old, new), encoding="utf-8")
print(f"SEO URL updated: {old} → {new}")
