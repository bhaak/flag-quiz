#!/usr/bin/env python3
"""Build the single-file index.html from src/ and data/countries.json.

    python3 scripts/build.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
DATA = ROOT / "data" / "countries.json"
OUT = ROOT / "index.html"


def main():
    countries = json.loads(DATA.read_text(encoding="utf-8"))
    if len(countries) != 197:
        raise SystemExit(f"expected 197 countries, got {len(countries)}")
    for asset in (
        "manifest.webmanifest",
        "sw.js",
        "icons/icon-192.png",
        "icons/icon-512.png",
        "icons/apple-touch-icon.png",
    ):
        if not (ROOT / asset).is_file():
            raise SystemExit(f"missing PWA asset: {asset}")

    template = (SRC / "index.template.html").read_text(encoding="utf-8")
    data_js = (
        "const COUNTRIES = "
        + json.dumps(countries, ensure_ascii=False).replace("<", "\\u003c")
        + ";"
    )
    replacements = {
        "{{STYLE}}": (SRC / "style.css").read_text(encoding="utf-8").rstrip("\n"),
        "{{DATA}}": data_js,
        "{{LOGIC}}": (SRC / "logic.js").read_text(encoding="utf-8").rstrip("\n"),
        "{{APP}}": (SRC / "app.js").read_text(encoding="utf-8").rstrip("\n"),
    }
    html = template
    for placeholder, content in replacements.items():
        if placeholder not in html:
            raise SystemExit(f"placeholder missing in template: {placeholder}")
        html = html.replace(placeholder, content)
    if "{{" in html:
        raise SystemExit("unreplaced placeholder remains in output")

    OUT.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT.name}: {OUT.stat().st_size / 1048576:.2f} MB")


if __name__ == "__main__":
    main()
