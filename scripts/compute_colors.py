#!/usr/bin/env python3
"""Compute quantized flag colors and their area shares for data/countries.json.

    python3 scripts/compute_colors.py

Requires librsvg via GdkPixbuf (python3-gi), Pillow and NumPy. Only needed
when the dataset is regenerated; build.py and the app have no runtime
dependency on it.

Algorithm:
- Rasterize each SVG at 1000 px width and ignore transparent pixels.
- Ignore anti-aliasing edge pixels (pixels next to a different color within
  channel difference 32), so blended edge colors do not count as flag colors.
- Cluster exact pixel colors greedily, merging colors within RGB distance 48
  into the nearest existing cluster (weighted average).
- Clusters below 0.1 % of the opaque area are folded into the nearest major
  cluster, so the remaining shares sum to 100 %.
- Store each major color as its most frequent exact pixel color plus share.
- Equal-share colors are ordered like the flag pattern: top-to-bottom for
  horizontal patterns, left-to-right for vertical patterns.
"""

import json
import math
import pathlib
import tempfile

import gi

gi.require_version("GdkPixbuf", "2.0")
from gi.repository import GdkPixbuf  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "countries.json"
WIDTH = 1000
EDGE_DIFF = 32
MERGE_DISTANCE = 48.0
MIN_SHARE = 0.001
TIE_TOLERANCE = 0.0015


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


def interior_pixels(image):
    arr = np.asarray(image.convert("RGBA"), dtype=np.int16)
    rgb = arr[:, :, :3]
    valid = arr[:, :, 3] >= 128
    height, width = valid.shape
    padded_rgb = np.pad(rgb, ((1, 1), (1, 1), (0, 0)), mode="edge")
    padded_valid = np.pad(valid, ((1, 1), (1, 1)), mode="constant", constant_values=False)
    edge = np.zeros(valid.shape, dtype=bool)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            neighbor_rgb = padded_rgb[1 + dy:1 + dy + height, 1 + dx:1 + dx + width]
            neighbor_valid = padded_valid[1 + dy:1 + dy + height, 1 + dx:1 + dx + width]
            diff = np.abs(rgb - neighbor_rgb).max(axis=2)
            edge |= valid & (~neighbor_valid | (diff > EDGE_DIFF))
    keep = valid & ~edge
    if not keep.any():
        keep = valid
    ys, xs = np.nonzero(keep)
    return rgb[ys, xs], xs, ys, width, height


def count_colors(pixels):
    unique, counts = np.unique(pixels, axis=0, return_counts=True)
    return {
        (int(color[0]), int(color[1]), int(color[2])): int(count)
        for color, count in zip(unique, counts)
    }


def spatial_stats(pixels, xs, ys, width, height, colors):
    palette = np.array([
        [int(color["hex"][1:3], 16), int(color["hex"][3:5], 16), int(color["hex"][5:7], 16)]
        for color in colors
    ], dtype=np.int32)
    pixels = pixels.astype(np.int32)
    nearest = np.zeros(len(pixels), dtype=np.int16)
    best = np.full(len(pixels), np.iinfo(np.int64).max, dtype=np.int64)
    for index, color in enumerate(palette):
        diff = pixels - color
        distance_sq = (diff * diff).sum(axis=1)
        mask = distance_sq < best
        best[mask] = distance_sq[mask]
        nearest[mask] = index
    stats = []
    for index in range(len(colors)):
        selected = nearest == index
        if not selected.any():
            stats.append((0.5, 0.5))
            continue
        stats.append((float(xs[selected].mean()) / width, float(ys[selected].mean()) / height))
    return stats


def order_colors(colors, stats):
    if len(colors) <= 1:
        return colors
    mean_x = sum(color["share"] * stat[0] for color, stat in zip(colors, stats))
    mean_y = sum(color["share"] * stat[1] for color, stat in zip(colors, stats))
    var_x = sum(color["share"] * (stat[0] - mean_x) ** 2 for color, stat in zip(colors, stats))
    var_y = sum(color["share"] * (stat[1] - mean_y) ** 2 for color, stat in zip(colors, stats))
    axis = 1 if var_y >= var_x else 0
    items = sorted(zip(colors, stats), key=lambda item: -item[0]["share"])
    ordered = []
    group = []
    group_max = None
    for item in items:
        if group and group_max - item[0]["share"] <= TIE_TOLERANCE:
            group.append(item)
        else:
            if group:
                ordered.extend(sorted(group, key=lambda entry: (entry[1][axis], -entry[0]["share"])))
            group = [item]
            group_max = item[0]["share"]
    if group:
        ordered.extend(sorted(group, key=lambda entry: (entry[1][axis], -entry[0]["share"])))
    return [item[0] for item in ordered]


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
            pixels, xs, ys, width, height = interior_pixels(image)
            colors = quantize(count_colors(pixels))
            stats = spatial_stats(pixels, xs, ys, width, height, colors)
            country["colors"] = order_colors(colors, stats)
            if index % 25 == 0 or index == len(countries):
                print(f"{index}/{len(countries)}")
    DATA.write_text(
        json.dumps(countries, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote colors for {len(countries)} countries")


if __name__ == "__main__":
    main()
