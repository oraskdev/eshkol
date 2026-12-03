"""Audit public magazine pages without signing in or changing production data."""
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
from html.parser import HTMLParser
import re
import hashlib
import json
import os
import time
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree as ET

SITE = "https://kitaalef.com"
ORIGIN = os.environ.get("VERIFY_ORIGIN", SITE).rstrip("/")
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def fetch(path):
    for attempt in range(3):
        try:
            request = Request(ORIGIN + path, headers={"User-Agent": "KitaAlef-Public-QA/1.0"})
            with urlopen(request, timeout=30) as response:
                assert response.status == 200 and response.geturl() == ORIGIN + path, path
                assert "noindex" not in response.headers.get("X-Robots-Tag", "").lower(), path
                return response.read(2_000_000).decode("utf-8")
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


class Story(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = ""
        self.schema = []
        self.body = []
        self.headings = []
        self.links = []
        self.robots = ""
        self.capture = ""
        self.article = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article":
            self.article = True
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        if tag == "meta" and attrs.get("name") == "robots":
            self.robots = attrs.get("content", "").lower()
        if self.article and tag == "a":
            self.links.append(attrs.get("href", ""))
        if self.article and tag in ("p", "h1", "h2"):
            self.capture = tag
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.capture = "schema"

    def handle_endtag(self, tag):
        if tag == "article":
            self.article = False
        if tag == self.capture or tag == "script" and self.capture == "schema":
            self.capture = ""

    def handle_data(self, data):
        if self.capture == "schema":
            items = json.loads(data)
            self.schema.extend(items if isinstance(items, list) else [items])
        elif self.capture == "p":
            self.body.append(data.strip())
        elif self.capture in ("h1", "h2"):
            self.headings.append(data.strip())


def audit(url):
    path = urlsplit(url).path
    assert url == SITE + path and path.startswith("/magazine/"), url
    doc = Story()
    doc.feed(fetch(path))
    schema = next(row for row in doc.schema if row.get("@type") == "BlogPosting")
    assert doc.canonical == url == schema["mainEntityOfPage"], path
    assert "noindex" not in doc.robots and schema["headline"] in doc.headings, path
    assert {"איך מתחילים", "דוגמה", "בדיקה והמשך"}.issubset(doc.headings), path
    assert any(link.startswith("/learn/") for link in doc.links), path
    assert sum(len(p.split()) for p in doc.body) >= 42, path
    assert schema["inLanguage"] == "he" and schema["image"] and schema["datePublished"], path
    category = next(link.rsplit("/", 1)[1] for link in doc.links if link.startswith("/magazine/category/"))
    return category, schema["headline"], hashlib.sha256(" ".join(doc.body).encode()).hexdigest()


def main():
    sitemap = ET.fromstring(fetch("/sitemap.xml"))
    maps = [x.text for x in sitemap.findall("s:sitemap/s:loc", NS)]
    assert SITE + "/sitemaps/magazine.xml" in maps
    robots = RobotFileParser()
    robots.parse(fetch("/robots.txt").splitlines())
    urls = [x.text for address in maps if re.fullmatch(r"/sitemaps/magazine(?:-[0-9]+)?\.xml", urlsplit(address).path)
            for x in ET.fromstring(fetch(urlsplit(address).path)).findall("s:url/s:loc", NS)]
    assert len(set(urls)) == len(urls) and len(urls) >= 250
    assert all(robots.can_fetch("Googlebot", url) and robots.can_fetch("bingbot", url) for url in urls)
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows = list(pool.map(audit, urls))
    assert len({r[1] for r in rows}) == len({r[2] for r in rows}) == len(rows)
    print(json.dumps({"origin": ORIGIN, "sitemaps": len(maps), "verified_guides": len(rows),
                      "categories": dict(sorted(Counter(r[0] for r in rows).items()))}, ensure_ascii=False))


if __name__ == "__main__":
    main()
