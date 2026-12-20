#!/usr/bin/env python3
"""Independent checker for the generated practice bank.

Reads the JSON lines written by export.ts, re-solves every exercise from its
inputs with separate Python code (no TypeScript is reused), and checks that:
  * the recomputed canonical answer equals the exercise's value,
  * the value appears in the answer sentence and in the worked solution,
  * every shown input number appears in the prompt.
Only exercises that pass every check get a digest in the output file, which the
progress report uses to count verified worked exercises.

Usage: python3 -I scripts/practice-bank/verify.py <in.jsonl> <out.json>
"""
import hashlib
import json
import math
import re
import sys
from decimal import Decimal
from fractions import Fraction


def jsround(x):
    # JavaScript Math.round: halves round towards +infinity.
    return math.floor(x + 0.5)


def jsnum(x):
    if isinstance(x, int):
        return str(x)
    if float(x).is_integer():
        return str(int(x))
    return repr(float(x))


def num2(x):
    return jsnum(jsround(x * 100) / 100)


def money(x):
    cents = jsround(x * 100)
    return str(cents // 100) if cents % 100 == 0 else f"{cents / 100:.2f}"


def dec(text):
    d = Decimal(text)
    s = format(d.normalize(), "f")
    return s


def frac(f):
    f = Fraction(f)
    return str(f.numerator) if f.denominator == 1 else f"{f.numerator}/{f.denominator}"


def clock(minutes):
    return f"{(minutes // 60) % 24}:{minutes % 60:02d}"


def parse_clock(text):
    h, m = text.split(":")
    return int(h) * 60 + int(m)


def ints(text):
    return [int(v) for v in str(text).split(",")]


def factor(n):
    out, p = [], 2
    while n > 1:
        while n % p == 0:
            out.append(p)
            n //= p
        p += 1
    return "×".join(map(str, out))


def slope(dy, dx):
    if dy == 0:
        return "0"
    f = Fraction(dy, dx)
    return frac(f)


def solve(fam, p):
    if fam == "rate-change":
        kind = p["_kind"]
        if kind == "points":
            return str(p["b"] - p["a"])
        if kind == "decline":
            return str(100 * (1 - Fraction(p["b"], p["a"])))
        if kind == "baseline":
            return str(next(start for start in range(1, 101)
                            if start + Fraction(start * p["pct"], 100) == p["end"]))
        assert kind == "cohorts"
        return str(100 * (Fraction(p["b"], p["m"]) - Fraction(p["a"], p["n"])))
    if fam == "weighted-grades":
        kind = p["_kind"]
        if kind == "groups":
            scores = [p["a"]] * p["m"] + [p["b"]] * p["n"]
            return str(Fraction(sum(scores), len(scores)))
        assert p["w"] + p["v"] == 100
        weight = Fraction(p["w"], 100)
        if kind == "grade":
            return str(p["b"] + weight * (p["a"] - p["b"]))
        if kind == "missing":
            valid = [b for b in range(101) if b + weight * (p["a"] - b) == p["target"]]
            assert len(valid) == 1
            return str(valid[0])
        assert kind == "compare" and weight > Fraction(1, 2)
        return str(p["gain"] * (2 * weight - 1))
    g = lambda k: p[k]
    if fam in ("add-across-ten", "two-digit-addition"):
        return str(g("a") + g("b"))
    if fam in ("subtract-across-ten", "three-digit-subtraction"):
        return str(g("a") - g("b"))
    if fam == "missing-addend":
        return str(g("c") - g("a"))
    if fam == "compare-numbers":
        return ">" if g("a") > g("b") else "<"
    if fam == "change-from-bill":
        return str(g("bill") - g("p"))
    if fam == "elapsed-minutes":
        if "start" in p:
            return clock(parse_clock(g("start")) + g("d"))
        return str(60 - parse_clock(g("now")) % 60)
    if fam == "equal-groups-multiplication":
        return str(g("a") * g("b"))
    if fam == "division-with-remainder":
        return f"{g('n') // g('d')} שארית {g('n') % g('d')}"
    if fam == "rectangle-perimeter":
        return str(2 * (g("w") + g("h")))
    if fam == "rectangle-missing-side":
        return str(g("per") // 2 - g("w"))
    if fam == "l-shape-area":
        if p["_kind"] == "rect":
            return str(g("w") * g("h"))
        return str(g("W") * g("H") - g("cw") * g("ch"))
    if fam == "rounding":
        to = p["_to"]
        q, r = divmod(g("n"), to)
        return str((q + (1 if 2 * r >= to else 0)) * to)
    if fam == "kilograms-grams":
        return str(g("kg") * 1000 + g("g1") + g("g2"))
    if fam == "times-tens-hundreds":
        return str(g("a") * g("m"))
    if fam == "fraction-of-quantity":
        return str(g("N") // g("d") * g("n"))
    if fam == "equivalent-fractions":
        return str(g("a") * (g("c") // g("b")))
    if fam == "add-unlike-fractions":
        return frac(Fraction(g("a"), g("b")) + Fraction(g("c"), g("d")))
    if fam == "mixed-to-improper":
        if p["_dir"] == "to-improper":
            return f"{g('w') * g('d') + g('n')}/{g('d')}"
        if p["_dir"] == "slices":
            return str(g("w") * g("d") + g("n"))
        return f"{g('top') // g('d')} {g('top') % g('d')}/{g('d')}"
    if fam == "decimal-powers-of-ten":
        x = Decimal(g("x"))
        return dec(x * g("p") if g("op") == "mul" else x / g("p"))
    if fam == "decimal-compare":
        return dec(max(Decimal(g("a")), Decimal(g("b"))))
    if fam == "shekels-agorot-change":
        cents = g("bill") * 100 - int((Decimal(g("price")) * 100).to_integral_value())
        return str(cents // 100) if cents % 100 == 0 else f"{cents // 100}.{cents % 100:02d}"
    if fam == "greatest-common-divisor-cut":
        return str(math.gcd(g("a"), g("b")))
    if fam == "divisibility-missing-digit":
        known = sum(int(c) for c in g("shown") if c.isdigit())
        by = g("by")
        return str((by - known % by) % by)
    if fam == "prime-factorization":
        return factor(g("n"))
    if fam == "triangle-area":
        v = g("b") * g("h")
        return str(v // 2) if v % 2 == 0 else repr(v / 2)
    if fam == "triangle-third-angle":
        k = p["_kind"]
        if k == "any":
            return str(180 - g("a") - g("b"))
        if k == "right":
            return str(90 - g("a"))
        v = Fraction(180 - g("top"), 2)
        return frac(v)
    if fam == "angles-line-point":
        return str(p["_total"] - sum(ints(g("known"))))
    if fam == "box-volume-surface":
        a, b, c = g("a"), g("b"), g("c")
        return str(a * b * c) if p["_kind"] == "volume" else str(2 * (a * b + a * c + b * c))
    if fam == "circle-circumference":
        k = p["_kind"]
        if k == "c":
            return num2(3.14 * g("d"))
        if k == "c-r":
            return num2(3.14 * (float(g("radius")) * 2))
        c = jsround(3.14 * g("d") * 100) / 100
        return num2(c * g("turns"))
    if fam == "circle-area":
        r = g("rad") if "rad" in p else g("diameter") // 2
        return num2(3.14 * r * r)
    if fam == "order-of-operations":
        expr = g("expr")
        if not re.fullmatch(r"[\d+\-*/() ]+", expr):
            raise ValueError("unexpected expression")
        v = eval(expr, {"__builtins__": {}}, {})
        if float(v) != int(v):
            raise ValueError("non-integer result")
        return str(int(v))
    if fam == "ratio-split":
        return str(g("total") // (g("a") + g("b")) * g("a"))
    if fam == "unit-price":
        per1 = float(g("p1")) / g("q1") * 100
        per2 = float(g("p2")) / g("q2") * 100
        return money(jsround(min(per1, per2) * 100) / 100)
    if fam == "percent-change":
        k = p["_kind"]
        if k == "discount":
            return money(float(Decimal(g("price")) * (100 - g("pct")) / 100))
        if k == "reverse":
            return jsnum(Decimal(g("after")) * 100 / (100 - g("pct")))
        mid = Decimal(g("price")) * (100 + g("up")) / 100
        return money(float(mid * (100 - g("up")) / 100))
    if fam == "linear-equation-brackets":
        x = Fraction(g("rhs") - p.get("c", p.get("_c")), g("a")) - g("b")
        return frac(x)
    if fam == "pythagoras":
        if "x1" in p:
            s = (g("x2") - g("x1")) ** 2 + (g("y2") - g("y1")) ** 2
        elif p["_find"] == "hyp":
            s = g("A") ** 2 + g("B") ** 2
        else:
            s = g("C") ** 2 - g("A") ** 2
        root = math.isqrt(s)
        if root * root != s:
            raise ValueError("not a perfect square")
        return str(root)
    if fam == "polygon-angles":
        k = p["_kind"]
        if k == "sum":
            return str((g("n") - 2) * 180)
        if k == "interior":
            return frac(180 - Fraction(360, g("m")))
        return frac(Fraction(360) / Fraction(g("ext")))
    if fam == "mean-target":
        xs = ints(g("scores"))
        if p["_kind"] == "mean":
            return jsnum(jsround(sum(xs) / len(xs) * 10) / 10)
        return str(g("target") * (len(xs) + 1) - sum(xs))
    if fam == "median":
        xs = sorted(ints(g("xs")))
        n = len(xs)
        m = Fraction(xs[n // 2]) if n % 2 else Fraction(xs[n // 2 - 1] + xs[n // 2], 2)
        return frac(m) if m.denominator == 1 else jsnum(float(m))
    if fam == "inverse-proportion":
        if "v1" in p:
            return frac(Fraction(g("v1") * g("t"), g("v2")))
        return frac(Fraction(g("a") * g("t"), g("b")))
    if fam == "scientific-notation-product":
        a, b = float(g("a")), float(g("b"))
        c = jsround(a * b * 100) / 100
        e = g("m") + g("n")
        if c >= 10:
            c = jsround(c * 100) / 1000
            e += 1
        return f"{jsnum(jsround(c * 1000) / 1000)}×10^{e}"
    if fam == "arithmetic-sequence":
        a1, d, n = g("a1"), p["_d"], g("n")
        an = a1 + (n - 1) * d
        if p["_kind"] == "term":
            return str(an)
        s = Fraction(n * (a1 + an), 2)
        return frac(s) if s.denominator == 1 else jsnum(float(s))
    if fam == "simple-compound-interest":
        P, r, y = g("P"), g("rate"), g("y")
        total = P * (1 + r / 100) ** y if p["_type"] == "compound" else P * (1 + (r * y) / 100)
        return money(jsround(total * 100) / 100)
    if fam == "midpoint-endpoint":
        if p["_find"] == "mid":
            return f"({frac(Fraction(g('x1') + g('x2'), 2))},{frac(Fraction(g('y1') + g('y2'), 2))})"
        return f"({2 * g('mx') - g('x1')},{2 * g('my') - g('y1')})"
    if fam == "slope-two-points":
        dy, dx = g("y2") - g("y1"), g("x2") - g("x1")
        if p["_find"] == "slope":
            return slope(dy, dx)
        return slope(-dx, dy)
    raise KeyError("no solver for " + fam)


def shown_numbers(params):
    out = []
    for k, v in params.items():
        if k.startswith("_") or k in ("op",):
            continue
        out += re.findall(r"\d+(?:\.\d+)?", str(v))
    return out


# Values given in words or implied by the wording are checked against the prompt here.
WORDING = {
    ("rounding", "_to"): {10: "לעשרת הקרובה", 100: "למאה הקרובה", 1000: "לאלף הקרוב"},
    ("angles-line-point", "_total"): {90: "זווית ישרה", 180: "קו ישר", 360: "מקיפות נקודה"},
}


def wording_problems(item):
    out = []
    p = item["params"]
    for (fam, key), words in WORDING.items():
        if item["family"] == fam and words[p[key]] not in item["prompt"]:
            out.append(f"{key}={p[key]} not stated in prompt")
    if item["family"] == "arithmetic-sequence":
        a1, d = p["a1"], p["_d"]
        terms = f"{a1}, {a1 + d}, {a1 + 2 * d}"
        if terms not in item["prompt"]:
            out.append("first three terms do not match a1 and d")
    if item["family"] == "linear-equation-brackets" and "_c" in p and re.search(r"\) [+−] \d", item["prompt"]):
        out.append("constant shown although c is 0")
    return out


def digest(item):
    raw = json.dumps([item["prompt"], item["answer"], item["why"]], ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


def compact(value):
    return re.sub(r"\s+", "", value)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    families, failures, total = {}, [], 0
    with open(src, encoding="utf-8") as fh:
        for line in fh:
            if not line.strip():
                continue
            item = json.loads(line)
            total += 1
            fam = item["family"]
            entry = families.setdefault(fam, {"count": 0, "verified": 0, "digests": []})
            entry["count"] += 1
            problems = []
            try:
                expected = solve(fam, item["params"])
            except Exception as exc:  # noqa: BLE001 - recorded as a failure
                expected, problems = None, [f"solver error: {exc}"]
            if expected is not None and compact(expected) != compact(item["value"]):
                problems.append(f"value {item['value']!r} != recomputed {expected!r}")
            prompt_numbers = set(re.findall(r"\d+(?:\.\d+)?", item["prompt"]))
            missing = [n for n in shown_numbers(item["params"]) if n not in prompt_numbers]
            if missing:
                problems.append(f"inputs not in prompt: {missing}")
            problems += wording_problems(item)
            core = re.sub(r"[()]", "", item["value"]).split(",")[0].split("×")[0].split(" ")[0]
            if core and core not in item["answer"]:
                problems.append("value missing from answer")
            if core and core not in item["why"]:
                problems.append("value missing from worked solution")
            for field in ("prompt", "answer", "why"):
                if re.search(r"undefined|NaN|Infinity|\[object", item[field]):
                    problems.append(f"bad text in {field}")
            if problems:
                failures.append({"family": fam, "index": item["index"], "problems": problems})
                continue
            entry["verified"] += 1
            entry["digests"].append(digest(item))
    report = {
        "method": "Each exercise re-solved from its inputs by scripts/practice-bank/verify.py (independent Python solver); digest = first 16 hex of sha256(JSON [prompt, answer, why]).",
        "exercises": total,
        "verified": sum(f["verified"] for f in families.values()),
        "families": {k: {"count": v["count"], "verified": v["verified"], "digests": "".join(v["digests"])} for k, v in sorted(families.items())},
    }
    with open(dst, "w", encoding="utf-8") as fh:
        json.dump(report, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write("\n")
    print(f"checked {total}, verified {report['verified']}, failed {len(failures)}")
    for f in failures[:40]:
        print("FAIL", f["family"], f["index"], "; ".join(f["problems"]))
    by = {}
    for f in failures:
        by[f["family"]] = by.get(f["family"], 0) + 1
    if by:
        print("failures by family:", by)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
