"""Run with python -m unittest discover -s tests -p test_completion_inventory.py."""
import runpy
import unittest
from pathlib import Path
from xml.etree import ElementTree as ET

audit = runpy.run_path(str(Path(__file__).parents[1] / "scripts/editorial/reconcile-completion.py"))
SITE = audit["SITE"]
NS = audit["NS"]


def read_inventory(names, overrides=None):
    root = ET.Element(NS + "sitemapindex")
    data = {}
    for name in names:
        url = SITE + "/sitemaps/" + name + ".xml"
        ET.SubElement(ET.SubElement(root, NS + "sitemap"), NS + "loc").text = url
        sheet = ET.Element(NS + "urlset")
        for path in (overrides or {}).get(name, ["/" + name]):
            ET.SubElement(ET.SubElement(sheet, NS + "url"), NS + "loc").text = SITE + path
        data[url] = ET.tostring(sheet)
    return audit["inventory"](root, data.__getitem__)


class InventoryTests(unittest.TestCase):
    maps = sorted(audit["REQUIRED_MAPS"])

    def test_expansion_and_recency(self):
        names = self.maps + ["learning-3", "learning-2", "additional-section"]
        urls, counts = read_inventory(names, {"recent-news": ["/news"]})
        self.assertEqual(len(counts), len(names))
        self.assertEqual(len(urls), len(names) - 1)
        self.assertIn(SITE + "/learning-3", urls)
        self.assertIn(SITE + "/languages", urls)
        read_inventory(self.maps, {"recent-news": []})

    def test_missing_repeated_or_malformed_maps(self):
        for names in [self.maps + ["learning-3"], self.maps + ["news"],
                      self.maps + ["news-1"], self.maps + ["recent-news-2"],
                      [m for m in self.maps if m != "languages"] + ["games-2"]]:
            with self.subTest(names=names), self.assertRaises(ValueError):
                read_inventory(names)

    def test_repeated_and_private_destinations(self):
        for paths in [["/learning"], ["/api/learning/file"], ["/admin/growth"],
                      ["/classroom/abc"], ["/ar/admin"], ["/%61pi/file"], ["/x/../account"], ["/games?tracking=1"], []]:
            with self.subTest(paths=paths), self.assertRaises(ValueError):
                read_inventory(self.maps + ["learning-2"], {"learning-2": paths})
