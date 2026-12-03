"""Report supplied search intents against actual canonical destinations. No network calls."""
import csv
import json
from pathlib import Path
import sys

# Each association has been checked against the page's visible exercise or calendar.
MATCHES = {
    "KW0510": ("/learn/weighted-grade", "Weighted mean of two assessment components"),
    "KW0511": ("/learn/weighted-grade", "Final grade with a percentage weight"),
    "KW0635": ("/calendars", "Published Hebrew-stream school breaks with the official source"),
    "KW0682": ("/learn/garden-lights", "Original Chanukah window craft"),
    "KW0752": ("/calendars", "Tel Aviv University periods with the institution link"),
    "KW0753": ("/calendars", "Hebrew University periods with the institution link"),
}

def main():
    source = Path(__file__).resolve().parents[2] / "content/seo/keyword-research.jsonl"
    writer = csv.writer(sys.stdout)
    writer.writerow(["id","query","cluster","intent","priority","volume","status","canonical","evidence_or_gap"])
    seen = set()
    for line in source.read_text().splitlines():
        row = json.loads(line)
        key = row["id"]
        if key in seen:
            raise ValueError("Duplicate research ID: " + key)
        seen.add(key)
        target, detail = MATCHES.get(key, ("",row["required_value"]))
        writer.writerow([key,row["primary"],row["cluster"],row["intent"],row["priority"],
                         row.get("volume"),"mapped" if target else "editorial-review",target,detail])
    if not MATCHES.keys() <= seen:
        raise ValueError("A mapped research ID is missing")

if __name__ == "__main__":
    main()
