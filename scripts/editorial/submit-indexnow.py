"""Submit up to 100 changed public URLs to Bing. Default mode prints the batch."""
import argparse
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

SITE = "https://kitaalef.com"
ROOT = Path(__file__).resolve().parents[2]


def get(url, require_indexable=True):
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": "KitaAlef-Public-QA/1.0"}), timeout=30) as r:
                if r.geturl() != url or r.status != 200 or (require_indexable and "noindex" in r.headers.get("X-Robots-Tag", "").lower()):
                    raise ValueError("Page unavailable: " + url)
                return r.read(2_000_000).decode()
        except HTTPError as err:
            if err.code not in (502,503,504) or attempt == 2:
                raise
            time.sleep(2 ** attempt)



class Canonical(HTMLParser):
    def __init__(self):
        super().__init__()
        self.url = ""
        self.indexable = True

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "link" and attrs.get("rel") == "canonical":
            self.url = attrs.get("href")
        if tag == "meta" and attrs.get("name") == "robots" and "noindex" in attrs.get("content", "").lower():
            self.indexable = False


def verify(url):
    page = Canonical()
    page.feed(get(url))
    same_root = url == SITE + "/" and page.url == SITE
    if (page.url != url and not same_root) or not page.indexable:
        raise ValueError("Canonical or robots mismatch: " + url)


def batch():
    urls = [SITE + path for path in ["/", "/magazine", "/news", "/news/editorial", "/custom-apps", "/learn",
            "/worksheets", "/teachers", "/parents", "/kindergarten", "/students", "/games", "/tools",
            "/calculators", "/calendars", "/psychometric", "/bagrut", "/ai-helper"]]
    ns = {"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
    catalogs = []
    for name, prefix in [("learning", "/learn/"), ("worksheets", "/worksheets/")]:
        xml = ET.fromstring(get(SITE + "/sitemaps/" + name + ".xml"))
        catalogs.append(deque(loc.text for loc in xml.findall("s:url/s:loc", ns)
                              if loc.text.startswith(SITE + prefix)))
    files = sorted((ROOT / "content/magazine").glob("*.txt"))
    urls.extend(SITE + "/magazine/category/" + file.stem for file in files)
    catalogs.extend(deque(SITE + "/magazine/" + line.partition("|")[0]
                          for line in f.read_text().splitlines()) for f in files)
    selected = dict.fromkeys(urls)
    while any(catalogs) and len(selected) < 100:
        for group in catalogs:
            if group and len(selected) < 100:
                selected[group.popleft()] = None
    return list(selected)[:100]



def everything():
    """Every canonical URL listed in the sitemap index (IndexNow accepts up to 10,000 per request)."""
    ns = {"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}
    index = ET.fromstring(get(SITE + "/sitemap.xml"))
    urls = []
    for loc in index.findall("s:sitemap/s:loc", ns):
        xml = ET.fromstring(get(loc.text))
        urls.extend(u.text for u in xml.findall("s:url/s:loc", ns) if u.text.startswith(SITE))
    return list(dict.fromkeys(urls))[:10000]


def tolerant(url):
    """Drop a URL that fails the canonical/robots check instead of aborting the batch."""
    try:
        verify(url)
        return url
    except Exception:
        return None


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--submit", action="store_true")
    parser.add_argument("--all", action="store_true", help="every sitemap URL, not the rotating batch of 100")
    args = parser.parse_args()
    urls = everything() if args.all else batch()
    if args.submit:
        key, = [p.stem for p in (ROOT / "public").glob("*.txt") if re.fullmatch("[a-f0-9]{32}",p.stem)]
        location = SITE + "/" + key + ".txt"
        if get(location, require_indexable=False).strip() != key:
            raise ValueError("Domain ownership file mismatch")
        if args.all:
            with ThreadPoolExecutor(max_workers=6) as pool:
                urls = [u for u in pool.map(tolerant, urls) if u]
        else:
            with ThreadPoolExecutor(max_workers=3) as pool:
                list(pool.map(verify, urls))
        data = {"host":"kitaalef.com","key":key,"keyLocation":location,"urlList":urls}
        request = Request("https://www.bing.com/indexnow", data=json.dumps(data).encode(),
                          headers={"Content-Type":"application/json; charset=utf-8","User-Agent":"KitaAlef-Editorial/1.0"})
        with urlopen(request, timeout=30) as r:
            print(json.dumps({"http":r.status, "submitted":len(urls),"endpoint":r.geturl()}))
    else:
        print("\n".join(urls))
