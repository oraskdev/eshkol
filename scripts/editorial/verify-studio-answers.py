"""Replay the published paper exercises offline with only the operations used in this workbook."""
import ast
import builtins
from collections import Counter
from datetime import date
from itertools import accumulate
import json
import math
import operator
from pathlib import Path

root = Path(__file__).resolve().parents[2]
records = json.loads((root / "content/completion/studio-answer-checks.json").read_text())
keys = json.loads((root / "src/lib/learning/worksheet-answers.json").read_text())
sheets = {r["slug"]: r for r in json.loads((root / "src/lib/learning/worksheet-index.json").read_text())}
names = {k: getattr(builtins, k) for k in (
    "len int bool sum abs min max all any list set sorted zip range divmod"
).split()}
names.update(math=math, Counter=Counter, date=date, accumulate=accumulate, operator=operator)
members = set("""removeprefix removesuffix strip rjust ljust zfill split find rfind replace
    isdecimal isnumeric isascii casefold join count issubset bit_length gcd lcm isqrt
    comb factorial prod values days or_""".split())
nodes = set("""Expression Constant Load Store Name BinOp Compare BoolOp UnaryOp Call
    Attribute Subscript Slice Tuple List Set GeneratorExp SetComp comprehension
    IfExp Mult Add Sub Div FloorDiv Mod Pow BitAnd BitXor LShift RShift USub
    Eq NotEq Lt LtE Gt GtE In And Or Starred keyword""".split())

def answer(value):
    if type(value) is str:
        return "״" + value + "״" if value.strip() else ("מחרוזת ריקה" if not value else repr(value))
    if type(value) is bool:
        return "אמת" if value else "שקר"
    if type(value) is float and value.is_integer():
        return str(int(value))
    return repr(value)

total = 0
for slug, cases in records.items():
    assert len(cases) == len(keys[slug]) == 3
    for case, published in zip(cases, keys[slug], strict=True):
        expression = case["expression"]
        parsed = ast.parse(expression, mode="eval")
        assert all(type(n).__name__ in nodes for n in ast.walk(parsed)), expression
        assert all(n.attr in members for n in ast.walk(parsed) if isinstance(n, ast.Attribute)), expression
        assert all(not n.id.startswith("_") for n in ast.walk(parsed) if isinstance(n, ast.Name))
        bindings = {"__builtins__": {}, **names}
        if "input" in case:
            # JSON serializes the paper's tuple literals as arrays. The printed method
            # preserves the exact expression and the prompt preserves the literal input.
            bindings["x"] = case["input"]
            assert expression in sheets[slug]["method"].splitlines(), slug
        value = eval(compile(parsed, "<worksheet>", "eval"), bindings)
        expected = case["expected"]
        if type(value) in (float, int) and type(expected) in (float, int):
            assert math.isclose(value, expected, abs_tol=1e-8), (slug, expression)
            label = answer(expected)
        else:
            assert json.loads(json.dumps(value,ensure_ascii=False)) == expected, (slug, expression)
            label = answer(value)
        assert published["answer"] == label, (slug, label, published["answer"])
        assert published["why"] and published["prompt"], slug
        total += 1
print(f"{total} checked published answers across {len(records)} worksheets")
