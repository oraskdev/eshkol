"""Reconcile a production snapshot. Only replace prior evidence after all checks succeed."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree
import hashlib
import json
import re
import time

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "content/completion"
SITE = "https://kitaalef.com"
NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"


def fetch(url):
    if urlsplit(url).netloc != "kitaalef.com" or not url.startswith(SITE + "/"):
        raise ValueError("Unexpected sitemap origin")
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": "KitaAlef-Public-QA/1.0"}), timeout=25) as res:
                if res.status != 200 or res.url != url or "noindex" in res.headers.get("X-Robots-Tag", "").lower() and not url.endswith("/progress"):
                    raise ValueError("Invalid public response: " + url)
                return res.read().decode()
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


class Meta(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = []
        self.blocked = False
        self.in_article = False
        self.paragraph = False
        self.words = 0
        self.edition = None
        self.section_count = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "meta" and a.get("name") in {"robots", "googlebot", "bingbot"}:
            self.blocked |= bool(re.search(r"\b(noindex|none)\b", a.get("content", ""), re.I))
        if tag == "article":
            self.in_article = True
            self.edition = a.get("data-edition")
        if tag == "section" and self.in_article and a.get("id", "").startswith("section-"):
            self.section_count += 1
        if tag == "p" and self.in_article:
            self.paragraph = True

    def handle_endtag(self, tag):
        if tag == "article":
            self.in_article = False
        if tag == "p":
            self.paragraph = False

    def handle_data(self, text):
        if self.paragraph:
            self.words += len(text.split())


def production_page(url):
    parser = Meta()
    parser.feed(fetch(url))
    canonicals = [SITE + "/" if x == SITE else x for x in parser.canonical]
    if parser.blocked or canonicals != [url]:
        raise ValueError("Indexability/canonical failure: " + url)
    return url, (parser.words, parser.edition, parser.section_count)


def write(name, data):
    path = OUT / name
    temp = path.with_suffix(".tmp")
    temp.write_text(data)
    temp.replace(path)


# Keep the release contract in sync with src/lib/editorial/feeds.ts.
REQUIRED_MAPS = frozenset("""
    site learning worksheets kindergarten teachers parents students exams
    games tools calendar magazine news recent-news languages
""".split())


def inventory(index, read=fetch):
    """Check all categories and contiguous shards before crawling any page."""
    if index.tag != NS + "sitemapindex":
        raise ValueError("Invalid sitemap index")
    groups = {}
    for entry in index.findall(NS + "sitemap"):
        link = entry.findtext(NS + "loc") or ""
        match = re.fullmatch(re.escape(SITE) + r"/sitemaps/([a-z]+(?:-[a-z]+)*)(?:-([1-9][0-9]{0,4}))?\.xml", link)
        if not match or match[2] == "1" or (match[1] == "recent-news" and match[2]):
            raise ValueError("Invalid sitemap address: " + link)
        name, page = match[1], int(match[2] or 1)
        group = groups.setdefault(name, {})
        if page in group:
            raise ValueError("Repeated sitemap: " + link)
        group[page] = link
    missing = REQUIRED_MAPS.difference(groups)
    if missing:
        raise ValueError("Missing sitemap categories: " + ", ".join(sorted(missing)))
    for name, group in groups.items():
        if max(group) != len(group):
            raise ValueError("Non-contiguous sitemap shards: " + name)
    urls, counts = set(), {}
    for name, group in groups.items():
        seen = set()
        for link in group.values():
            sheet = ElementTree.fromstring(read(link))
            if sheet.tag != NS + "urlset":
                raise ValueError("Invalid sitemap root: " + link)
            entries = [u.findtext(NS + "loc") or "" for u in sheet.findall(NS + "url")]
            if len(entries) > 50000 or (not entries and name != "recent-news"):
                raise ValueError("Invalid sitemap size: " + link)
            for address in entries:
                address = SITE + "/" if address == SITE else address
                path = urlsplit(address)
                decoded = unquote(path.path)
                if (not address.startswith(SITE + "/") or path.query or path.fragment
                        or "//" in decoded or "\\" in decoded or set(decoded.split("/")) & {".", ".."}
                        or re.match(r"^/(?:[a-z]{2}/)?(?:admin|api|account|classroom)(?:/|$)", decoded, re.I)):
                    raise ValueError("Invalid public destination in " + link)
                if address in seen:
                    raise ValueError("Repeated destination in " + link)
                seen.add(address)
            counts[link] = len(entries)
        # A current article can occur in both news and recent-news.
        urls.update(seen)
    return urls, counts


def main():
    stamp = datetime.now(timezone.utc).isoformat()
    health = json.loads(fetch(SITE + "/api/editorial/progress"))
    index = ElementTree.fromstring(fetch(SITE + "/sitemap.xml"))
    urls, counts = inventory(index)
    with ThreadPoolExecutor(4) as pool:
        pages = dict(pool.map(production_page, sorted(urls)))
    if health["release"] != json.loads(fetch(SITE + "/api/editorial/progress"))["release"]:
        raise ValueError("Release changed while crawling; retry")
    outcomes = json.loads((OUT / "targets.json").read_text())
    accepted = health.get("acceptanceCounts",health["counts"])
    scope = {name: {"target": target, "observed": accepted[name],
                    "remaining": max(0, target - accepted[name])} for name, target in outcomes.items()}
    slugs = {url.rsplit("/", 1)[1]: words for url, words in pages.items()
             if re.fullmatch(r"/magazine/[a-z0-9-]+", urlsplit(url).path)}
    decisions = {r["id"]: r for r in map(json.loads,(ROOT/"content/seo/assessments.jsonl").read_text().splitlines())}
    supplied = list(map(json.loads,(ROOT/"content/seo/keyword-research.jsonl").read_text().splitlines()))
    for row in supplied:
        d = decisions[row["id"]]
        if row["primary"] != d["primary"] or row["variants"] != d["variants"]:
            raise ValueError("Stale keyword assessment " + row["id"])
        if d["canonical"] and SITE + d["canonical"] not in pages:
            raise ValueError("Missing assessed destination " + row["id"])
    if len(decisions) != len(supplied):
        raise ValueError("Unmatched keyword decisions")
    # Require the actual released text at the canonical. Word counts alone never approve depth.
    reviewed = {}
    for path in (ROOT/"content/magazine/editions").glob("*.txt"):
        lines = path.read_text().strip().splitlines()
        meta = json.loads(lines[0])
        slug = meta["slug"]
        if slug in slugs:
            page = fetch(SITE+"/magazine/"+slug)
            # React escapes punctuation in text nodes; compare parser text.
            from html import unescape
            text = unescape(page)
            if all(body in text for body in lines[2::2]):
                reviewed[slug] = str(path.relative_to(ROOT))
    for slug, (words, edition, sections) in slugs.items():
        if (edition and re.fullmatch(r"edition-assisted-[0-9a-f]{20}", edition)
                and words >= 320 and sections >= 4):
            reviewed[slug] = edition
    depth = [{"slug":s,"canonical":SITE+"/magazine/"+s,"articleParagraphWords":slugs[s][0],
              "publicEdition":slugs[s][1],
              "review":"reviewed_edition" if s in reviewed else "needs_depth_review",
              "source":reviewed.get(s)} for s in sorted(slugs)]
    for name, value in health.get("acceptanceCounts", {}).items():
        scope[name].update(observed=value, remaining=max(0,outcomes[name]-value))
    eligible_paths = {urlsplit(url).path for url in pages if
        re.fullmatch(r"/(?:learn|worksheets|games|tools|activities|calendars|studio)/[a-z0-9-]+",urlsplit(url).path)
        or re.fullmatch(r"/(?:teachers|parents|students|kindergarten|bagrut|worksheets|games|tools|calendars|magazine)",urlsplit(url).path)}
    eligible_paths.update("/magazine/"+slug for slug in reviewed)
    for name, value in (("guides",len(reviewed)),("publicPagesExcludingNews",len(eligible_paths)),
                        ("lessons",sum(path.startswith("/learn/") for path in eligible_paths)),
                        ("worksheets",sum(path.startswith("/worksheets/") for path in eligible_paths)),
                        ("calendarPages",sum(path.startswith("/calendars/") for path in eligible_paths))):
        scope[name].update(observed=value, remaining=max(0,outcomes[name]-value))
    report = {"crawlStartedAt":stamp,"verifiedAt":datetime.now(timezone.utc).isoformat(),"productionRelease":health["release"],"distinctPublicCanonicals":len(pages),
              "currentRuntimeTracker":SITE+"/api/editorial/progress","snapshotBasis":"Fetched all public sitemap categories, languages and shards and verified every declared canonical. Article verification records the rendered edition and article paragraph word count. Later publications are tracked by the live endpoint.","origin":SITE,"inventory":scope,"live":health,"sitemaps":counts,
              "guideDepth":{"reviewedEditions":len(reviewed),"awaitingReview":len(depth)-len(reviewed),
                           "reviewedSubstantialGuidesStillNeeded":max(0,outcomes["guides"]-len(reviewed)),
                           "items":"guide-depth.jsonl"},
              "editorialDecisions":"../seo/assessments.jsonl","execution":"workflow.json"}
    # Keep durable resource receipts and active work tracks across a fresh measurement.
    previous = json.loads((OUT / "state.json").read_text())
    for field in ("worksheetVerification", "editorialCompletionAutomation", "growthAutomation", "worksheetCoverage", "masterOperations"):
        if field in previous:
            report[field] = previous[field]
    master = json.loads((OUT / "master-operations.json").read_text())
    master.update(verifiedAt=report["verifiedAt"], verifiedRelease=health["release"])
    for name, counts_for_target in scope.items():
        row = master["content"][name]
        row.update(target=counts_for_target["target"], verifiedProductionCount=counts_for_target["observed"],
                   remaining=counts_for_target["remaining"],
                   status="in_progress" if counts_for_target["remaining"] else "numeric_target_met")
    write("master-operations.json", json.dumps(master, ensure_ascii=False, indent=2) + "\n")
    write("guide-depth.jsonl","".join(json.dumps(r,ensure_ascii=False)+"\n" for r in depth))
    write("state.json",json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps(scope))

if __name__ == "__main__":
    main()
