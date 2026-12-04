"""Reconcile every selectable worksheet combination with distinct canonical production URLs."""
import argparse
from collections import Counter
from datetime import datetime, timezone
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

GRADES = "א ב ג ד ה ו ז ח ט י יא יב".split()
SITE = "https://kitaalef.com"


def grade_range(label):
    parts = re.split("[-–־]", re.sub("[׳״'\"]", "", label))
    if len(parts) <= 2 and all(p in GRADES for p in parts):
        return GRADES.index(parts[0]), GRADES.index(parts[-1])
    return None


def age_matches(actual, selected):
    if not selected or actual == selected:
        return True
    if "גן" in (actual, selected):
        return actual.startswith("גן") and selected.startswith("גן")
    a, b = grade_range(actual), grade_range(selected)
    return bool(a and b and a[0] <= b[1] and b[0] <= a[1])


def read(origin, path):
    with urlopen(Request(origin + path, headers={"User-Agent": "KitaAlef-Worksheet-Audit/1.0"}), timeout=40) as res:
        if res.status != 200 or res.geturl() != origin + path:
            raise RuntimeError("Unexpected response for " + path)
        return res.read()


def reconcile(origin):
    inventory = json.loads(read(origin, "/api/learning/worksheet-coverage"))
    rows = inventory["worksheets"]
    slugs = {row["slug"] for row in rows}
    assert len(slugs) == len(rows), "Duplicate worksheet identifiers"
    sitemap = ET.fromstring(read(origin, "/sitemaps/worksheets.xml"))
    sitemap_slugs = {e.text.rsplit("/", 1)[1] for e in sitemap.findall(".//{*}loc") if re.fullmatch(re.escape(SITE) + r"/worksheets/[a-z0-9-]+", e.text)}
    assert sitemap_slugs == slugs, f"Worksheet catalogue differs from sitemap by {slugs ^ sitemap_slugs}"
    bands, subjects, levels = [[""] + inventory[key] for key in ("bands", "subjects", "levels")]
    counts = Counter()
    for row in rows:
        for band in bands:
            if age_matches(row["band"], band):
                for subject in {"", *row["subjects"]}:
                    for level in {"", *row["levels"]}:
                        counts[band, subject, level] += 1
    cells = [[b,s,l,counts[b,s,l]] for b in bands for s in subjects for l in levels]
    passed = sum(c[3] >= 10 for c in cells)
    return {"checkedUTC":datetime.now(timezone.utc).isoformat(),"origin":origin,"target":10,
            "uniqueWorksheets":len(slugs),"total":len(cells),"passed":passed,"below":len(cells)-passed,
            "empty":sum(c[3]==0 for c in cells),"fields":["band","subject","level","uniqueWorksheets"],
            "bands":bands,"subjects":subjects,"levels":levels,"cells":cells}


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origin",default=SITE)
    parser.add_argument("--output",required=True,type=Path)
    args=parser.parse_args()
    data=reconcile(args.origin)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n")
    print({k:data[k] for k in ("uniqueWorksheets","total","passed","below","empty")})
