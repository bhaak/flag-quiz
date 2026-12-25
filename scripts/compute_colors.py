#!/usr/bin/env python3
"""Compute quantized flag colors and their area shares for data/countries.json.

    python3 scripts/compute_colors.py

Requires librsvg via GdkPixbuf (python3-gi) and Pillow. Only needed when the
dataset is regenerated; build.py and the app have no runtime dependency on it.

Algorithm:
- Rasterize each SVG at 1000 px width and ignore transparent pixels.
- Cluster exact pixel colors greedily, merging colors within RGB distance 48
  into the nearest existing cluster (weighted average).
- Clusters below 1 % of the opaque area are folded into the nearest major
  cluster, so the remaining shares sum to 100 %.
- Store each major color as its most frequent exact pixel color plus share.
"""

import json
import math
import pathlib
import tempfile

import gi

gi.require_version("GdkPixbuf", "2.0")
from gi.repository import GdkPixbuf  # noqa: E402
from PIL import Image  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "countries.json"
WIDTH = 1000
MERGE_DISTANCE = 48.0
MIN_SHARE = 0.01


def distance(a, b):
    return math.sqrt(
        (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
    )


def render(svg, tmp):
    svg_path = tmp / "flag.svg"
    png_path = tmp / "flag.png"
    svg_path.write_text(svg, encoding="utf-8")
    pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_scale(
        str(svg_path), WIDTH, -1, True
    )
    pixbuf.savev(str(png_path), "png", [], [])
    return Image.open(png_path).convert("RGBA")


def count_colors(image):
    counts = {}
    for r, g, b, a in image.getdata():
        if a < 128:
            continue
        key = (r, g, b)
        counts[key] = counts.get(key, 0) + 1
    return counts


def quantize(counts):
    total = sum(counts.values())
    if not total:
        return []

    clusters = []
    for color, count in sorted(counts.items(), key=lambda item: (-item[1], item[0])):
        best = None
        best_distance = MERGE_DISTANCE
        for cluster in clusters:
            d = distance(color, cluster["avg"])
            if d <= best_distance:
                best = cluster
                best_distance = d
        if best is None:
            clusters.append({
                "count": count,
                "sum": [color[0] * count, color[1] * count, color[2] * count],
                "avg": color,
                "peak": color,
                "peak_count": count,
            })
        else:
            best["count"] += count
            for i in range(3):
                best["sum"][i] += color[i] * count
            best["avg"] = tuple(value / best["count"] for value in best["sum"])
            if count > best["peak_count"]:
                best["peak"] = color
                best["peak_count"] = count

    clusters.sort(key=lambda cluster: (-cluster["count"], cluster["peak"]))
    major = [c for c in clusters if c["count"] / total >= MIN_SHARE]
    minor = [c for c in clusters if c["count"] / total < MIN_SHARE]
    if not major:
        major = [clusters[0]]
        minor = clusters[1:]

    for cluster in minor:
        nearest = min(major, key=lambda target: distance(cluster["avg"], target["avg"]))
        nearest["count"] += cluster["count"]

    major.sort(key=lambda cluster: (-cluster["count"], cluster["peak"]))
    shares = [cluster["count"] / total for cluster in major]
    rounded = [round(share, 4) for share in shares]
    diff = round(1.0 - sum(rounded), 4)
    rounded[0] = round(rounded[0] + diff, 4)

    result = []
    for cluster, share in zip(major, rounded):
        r, g, b = cluster["peak"]
        result.append({
            "hex": f"#{r:02x}{g:02x}{b:02x}",
            "share": share,
        })
    return result


def main():
    countries = json.loads(DATA.read_text(encoding="utf-8"))
    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp = pathlib.Path(tmp_dir)
        for index, country in enumerate(countries, 1):
            image = render(country["svg"], tmp)
            country["colors"] = quantize(count_colors(image))
            if index % 25 == 0 or index == len(countries):
                print(f"{index}/{len(countries)}")
    DATA.write_text(
        json.dumps(countries, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote colors for {len(countries)} countries")


if __name__ == "__main__":
    main()
