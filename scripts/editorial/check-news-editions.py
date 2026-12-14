"""Compare today's public editions by story, Jerusalem day and publication instant."""
import datetime as dt
from email.utils import parsedate_to_datetime
import json
import sys
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo

ZONE = ZoneInfo("Asia/Jerusalem")
SITE = "https://kitaalef.com"
TARGET = 10


def read_xml(path):
    req = Request(SITE + path, headers={"User-Agent": "KitaAlef-Editorial/1.0"})
    with urlopen(req, timeout=40) as response:
        if response.url != SITE + path or response.status != 200:
            raise ValueError(path)
        return ET.fromstring(response.read())


def inspect(now):
    day = now.astimezone(ZONE).date()
    recent = {row.findtext("{*}loc"): row for row in read_xml("/sitemaps/recent-news.xml")}
    all_news = set()
    for item in read_xml("/sitemap.xml"):
        url = item.findtext("{*}loc")
        if url.startswith(SITE + "/sitemaps/news-") or url == SITE + "/sitemaps/news.xml":
            all_news.update(row.findtext("{*}loc") for row in read_xml(url[len(SITE):]))
    editions = {}
    for lang in ("he", "en", "ar", "ru"):
        feed = "/rss/news" + ("" if lang == "he" else "-" + lang) + ".xml"
        root = read_xml(feed)
        if root.findtext("channel/language") != lang:
            raise ValueError(feed)
        prefix = SITE + ("" if lang == "he" else "/" + lang) + "/news/"
        editions[lang] = {}
        for row in root.findall("channel/item"):
            date = parsedate_to_datetime(row.findtext("pubDate"))
            if date.astimezone(ZONE).date() != day or date > now:
                continue
            url = row.findtext("link")
            slug = url.removeprefix(prefix)
            if not slug or "/" in slug or slug in editions[lang]:
                raise ValueError("Duplicate or malformed link in " + feed)
            node = recent.get(url)
            if (node is None or url not in all_news
                    or node.findtext(".//{*}title") != row.findtext("title")
                    or node.findtext(".//{*}language") != lang
                    or dt.datetime.fromisoformat(node.findtext(".//{*}publication_date").replace("Z", "+00:00")).replace(microsecond=0) != date):
                raise ValueError("Sitemap mismatch for " + url)
            editions[lang][slug] = date.isoformat()
    union = set().union(*editions.values())
    return {
        "day": day.isoformat(), "checked": now.isoformat(), "zone": ZONE.key,
        "rssAndSitemaps": {lang: len(rows) for lang, rows in editions.items()},
        "missing": {lang: sorted(union.difference(rows)) for lang, rows in editions.items()},
        "slugs": sorted(union),
        "matched": len(union) == TARGET and all(rows == editions["he"] for rows in editions.values()),
    }


if __name__ == "__main__":
    report = inspect(dt.datetime.now(dt.timezone.utc))
    print(json.dumps(report, indent=2))
    sys.exit(0 if report["matched"] else 1)
