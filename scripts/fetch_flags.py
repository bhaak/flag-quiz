#!/usr/bin/env python3
"""Fetch all country flags and metadata from Wikidata and Wikimedia Commons.

Writes data/countries.json with names, aliases, continent, SVG source, license
and source URL for every country. Run from anywhere:

    python3 scripts/fetch_flags.py
"""

import json
import subprocess
import sys
import urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from curation import ALIASES, CONTINENT_BY_ISO, CONTINENTS, ISO_OVERRIDES, NAME_OVERRIDES

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "countries.json"
UA = "FlaggenQuiz/1.0 (offline flag quiz; local project)"
DOH_URL = "https://dns.google/resolve?name={host}&type=A"
DOH_IP = "8.8.8.8"
_ip_cache = {}

SPARQL = """SELECT ?country ?iso ?flag ?en ?de WHERE {
  ?country wdt:P31 wd:Q3624078; wdt:P41 ?flag.
  FILTER NOT EXISTS { ?country wdt:P576 ?end. }
  OPTIONAL { ?country wdt:P297 ?iso. }
  OPTIONAL { ?country rdfs:label ?en. FILTER(LANG(?en)="en") }
  OPTIONAL { ?country rdfs:label ?de. FILTER(LANG(?de)="de") }
}"""


def resolve(host):
    """Resolve a host via DNS-over-HTTPS. Returns None if DoH fails."""
    if host in _ip_cache:
        return _ip_cache[host]
    cmd = [
        "curl", "-sS", "--fail", "--max-time", "15",
        "--resolve", f"dns.google:443:{DOH_IP}",
        DOH_URL.format(host=host),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    ip = None
    if proc.returncode == 0:
        answers = json.loads(proc.stdout).get("Answer", [])
        ips = [a["data"] for a in answers if a.get("type") == 1]
        if ips:
            ip = ips[0]
    _ip_cache[host] = ip
    return ip


def curl(url, retries=3):
    """Fetch a URL as bytes, working around broken local DNS via DoH."""
    host = urllib.parse.urlparse(url).hostname
    ip = resolve(host)
    cmd = ["curl", "-sS", "--fail", "-L", "--max-time", "90", "-A", UA]
    if ip:
        cmd += ["--resolve", f"{host}:443:{ip}"]
    cmd.append(url)
    last_error = b""
    for _ in range(retries):
        proc = subprocess.run(cmd, capture_output=True)
        if proc.returncode == 0:
            return proc.stdout
        last_error = proc.stderr
    raise RuntimeError(f"request failed for {url}: {last_error.decode(errors='replace')}")


def fetch_json(url):
    return json.loads(curl(url).decode("utf-8"))


def fetch_countries():
    url = "https://query.wikidata.org/sparql?format=json&query=" + urllib.parse.quote(SPARQL)
    bindings = fetch_json(url)["results"]["bindings"]
    countries = {}
    for row in bindings:
        qid = row["country"]["value"].rsplit("/", 1)[-1]
        entry = countries.setdefault(qid, {
            "qid": qid, "iso": set(), "en": set(), "de": set(),
            "flag": urllib.parse.unquote(row["flag"]["value"].rsplit("/", 1)[-1]),
        })
        if "iso" in row:
            entry["iso"].add(row["iso"]["value"])
        if "en" in row:
            entry["en"].add(row["en"]["value"])
        if "de" in row:
            entry["de"].add(row["de"]["value"])

    result = []
    for entry in countries.values():
        iso = ISO_OVERRIDES.get(entry["qid"]) or (sorted(entry["iso"])[0] if entry["iso"] else None)
        if not iso:
            raise SystemExit(f"no ISO code for {entry}")
        result.append({
            "qid": entry["qid"],
            "iso": iso,
            "flag_file": entry["flag"],
            "label_en": sorted(entry["en"])[0],
            "label_de": sorted(entry["de"])[0],
        })
    return sorted(result, key=lambda c: c["iso"])


def fetch_commons_metadata(countries):
    """Fetch size, license and source URL for each flag file."""
    by_title = {}
    titles = ["File:" + c["flag_file"] for c in countries]
    for start in range(0, len(titles), 40):
        batch = titles[start:start + 40]
        params = urllib.parse.urlencode({
            "action": "query", "format": "json", "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiextmetadatafilter": "LicenseShortName|AttributionRequired",
            "redirects": "1", "titles": "|".join(batch),
        })
        data = fetch_json("https://commons.wikimedia.org/w/api.php?" + params)
        query = data["query"]
        normalized = {n["from"]: n["to"] for n in query.get("normalized", [])}
        redirects = {r["from"]: r["to"] for r in query.get("redirects", [])}
        pages = {p["title"]: p for p in query["pages"].values()}
        for title in batch:
            resolved = normalized.get(title, title)
            resolved = redirects.get(resolved, resolved)
            by_title[title] = pages.get(resolved)

    metadata = {}
    for c in countries:
        page = by_title.get("File:" + c["flag_file"])
        if not page or "imageinfo" not in page:
            raise SystemExit(f"missing flag file: {c['flag_file']}")
        info = page["imageinfo"][0]
        if info["mime"] != "image/svg+xml":
            raise SystemExit(f"not an SVG: {c['flag_file']} ({info['mime']})")
        extmeta = info.get("extmetadata", {})
        metadata[c["iso"]] = {
            "url": info["url"].split("?")[0],
            "size": info["size"],
            "license": extmeta.get("LicenseShortName", {}).get("value", "Unknown"),
            "attribution_required": extmeta.get("AttributionRequired", {}).get("value") == "true",
            "source_url": info["descriptionurl"],
        }
    return metadata


def main():
    for host in ("query.wikidata.org", "commons.wikimedia.org", "upload.wikimedia.org"):
        resolve(host)

    print("Fetching country list from Wikidata...", flush=True)
    countries = fetch_countries()
    print(f"  {len(countries)} countries", flush=True)

    print("Fetching flag metadata from Wikimedia Commons...", flush=True)
    metadata = fetch_commons_metadata(countries)

    print("Downloading SVG flags...", flush=True)
    with ThreadPoolExecutor(max_workers=6) as pool:
        svgs = dict(zip(
            [c["iso"] for c in countries],
            pool.map(lambda c: curl(metadata[c["iso"]]["url"]).decode("utf-8"), countries),
        ))

    entries = []
    for c in countries:
        iso = c["iso"]
        name_de, name_en = NAME_OVERRIDES.get(iso, (c["label_de"], c["label_en"]))
        continent = CONTINENT_BY_ISO.get(iso)
        if continent not in CONTINENTS:
            raise SystemExit(f"missing continent for {iso} ({name_en})")
        aliases = ALIASES.get(iso, {})
        entries.append({
            "iso": iso,
            "name": {"de": name_de, "en": name_en},
            "aliases": {
                "de": aliases.get("de", []),
                "en": aliases.get("en", []),
            },
            "continent": continent,
            "svg": svgs[iso],
            "license": metadata[iso]["license"],
            "attributionRequired": metadata[iso]["attribution_required"],
            "sourceUrl": metadata[iso]["source_url"],
        })

    if len(entries) != 197:
        raise SystemExit(f"expected 197 countries, got {len(entries)}")
    if len({e["iso"] for e in entries}) != len(entries):
        raise SystemExit("duplicate ISO codes")
    total = sum(len(e["svg"].encode("utf-8")) for e in entries)
    missing_svg = [e["iso"] for e in entries if "<svg" not in e["svg"]]
    if missing_svg:
        raise SystemExit(f"entries without SVG content: {missing_svg}")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(entries, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    licenses = {}
    for e in entries:
        licenses[e["license"]] = licenses.get(e["license"], 0) + 1
    print(f"Wrote {OUT.relative_to(ROOT)}: {len(entries)} countries, {total / 1048576:.2f} MB of SVG")
    print(f"Licenses: {licenses}")
    print("Attribution required:", [e["iso"] for e in entries if e["attributionRequired"]])


if __name__ == "__main__":
    main()
