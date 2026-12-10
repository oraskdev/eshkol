"""Verify age-matched, source-backed coverage against distinct canonical worksheet URLs."""
import argparse
from collections import defaultdict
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
    assert inventory["coveragePolicy"] == "age-matched-source-v1"
    eligible = inventory["eligibleSubjectsByBand"]
    levels = inventory["levels"]
    assert levels and all(levels) and len(set(levels)) == len(levels)
    cell_urls = defaultdict(set)
    pair_urls = defaultdict(set)
    for row in rows:
        url = SITE + "/worksheets/" + row["slug"]
        for band, subjects in eligible.items():
            if age_matches(row["band"], band):
                for subject in set(subjects).intersection(row["subjects"]):
                    pair_urls[band, subject].add(url)
                    for level in set(row["levels"]).intersection(levels):
                        cell_urls[band, subject, level].add(url)

    cells = []
    all_levels = []
    for band, subjects in eligible.items():
        for subject in subjects:
            union = set()
            for level in levels:
                urls = cell_urls[band, subject, level]
                cells.append([band, subject, level, len(urls)])
                union.update(urls)
            direct = pair_urls[band, subject]
            if union != direct:
                raise RuntimeError(f"All-level URL mismatch for {band}/{subject}: {sorted(direct ^ union)}")
            all_levels.append([band, subject, len(union)])
    passed = sum(cell[3] >= inventory["minimum"] for cell in cells)
    empty = sum(cell[3] == 0 for cell in cells)
    assert len(all_levels) == inventory["eligiblePairCount"]
    assert inventory["eligibleCoverage"] == {
        "total": len(cells), "satisfied": passed, "remaining": len(cells) - passed, "empty": empty,
    }, "Independent reconciliation disagrees with the published eligibility summary"
    return {
        "checkedUTC": datetime.now(timezone.utc).isoformat(), "origin": origin,
        "policy": inventory["coveragePolicy"], "target": inventory["minimum"],
        "uniqueWorksheets": len(slugs), "total": len(cells), "passed": passed,
        "below": len(cells) - passed, "empty": empty,
        "bands": list(eligible), "subjects": inventory["subjects"], "levels": levels,
        "allLevelUnionsChecked": len(all_levels),
        "allLevelUnionsAtMinimum": sum(row[2] >= inventory["minimum"] for row in all_levels),
        "eligiblePairCount": len(all_levels), "eligibleSubjectsByBand": eligible,
        "fields": ["band", "subject", "level", "uniqueWorksheets"], "cells": cells,
        "allLevelsFields": ["band", "subject", "uniqueWorksheets"], "allLevels": all_levels,
        "curriculumReviewByBand": {
            band: sorted(set(inventory["subjects"]) - set(subjects)) for band, subjects in eligible.items()
        },
    }


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--origin",default=SITE)
    parser.add_argument("--output",required=True,type=Path)
    args=parser.parse_args()
    data=reconcile(args.origin)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n")
    print({k:data[k] for k in ("uniqueWorksheets","total","passed","below","empty")})
