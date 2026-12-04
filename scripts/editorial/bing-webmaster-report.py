"""Read private Bing Webmaster property metrics for KitaAlef. Writes JSON to stdout.

Supply BING_WEBMASTER_API_KEY via the operator environment. Run locally or in a
private reporting job. No data is posted to Bing and no public page serves this report.
"""
import json
import os
import sys
from datetime import datetime, timezone
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

PROPERTY = "https://kitaalef.com/"
API = "https://ssl.bing.com/webmaster/api.svc/json/"
REPORTS = {
    "GetRankAndTrafficStats": ("Date", "Clicks", "Impressions"),
    "GetCrawlStats": ("Date", "CrawledPages", "InIndex", "CrawlErrors"),
    "GetQueryStats": ("Date", "Query", "Clicks", "Impressions", "AvgClickPosition", "AvgImpressionPosition"),
}

class FixedOrigin(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None  # The property token is valid only for the fixed HTTPS origin.

def extract(payload, fields):
    rows = payload["d"]
    if not isinstance(rows, list):
        raise ValueError("Unexpected Bing response")
    return [{field: row[field] for field in fields} for row in rows]

def collect(token, opener):
    query = urlencode({"siteUrl": PROPERTY, "apikey": token})
    reports = {}
    for method, fields in REPORTS.items():
        request = Request(API + method + "?" + query, headers={"Accept": "application/json"})
        with opener.open(request, timeout=30) as response:
            reports[method] = extract(json.load(response), fields)
    return reports

if __name__ == "__main__":
    report = {"property": PROPERTY, "observedAt": datetime.now(timezone.utc).isoformat()}
    token = os.environ.get("BING_WEBMASTER_API_KEY")
    if not token:
        report["status"] = "unconfigured"
    else:
        try:
            report["reports"] = collect(token, build_opener(FixedOrigin()))
            report["status"] = "available"
        except HTTPError as error:
            report.update(status="provider_error", httpStatus=error.code)
        except (URLError, OSError, KeyError, TypeError, ValueError):
            report["status"] = "report_unavailable"
    print(json.dumps(report, ensure_ascii=False))
    sys.exit(0 if report["status"] == "available" else 2)
