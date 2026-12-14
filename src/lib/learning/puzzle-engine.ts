import { tenBus } from "./ten-bus";
import { puzzleIndex } from "./puzzle-index";
export type Position = number[];
type Turn = { label: string; next: Position };
type Board = { view: string; turns: Turn[]; won: boolean };
const turn = (label: string, next: Position) => ({ label, next });
const swap = (state: Position, i: number, j: number) => {
  const next = state.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};
const bit = (n: number, i: number) => (n >> i) & 1;
const values = (n: number, weights: number[]) =>
  weights.reduce((sum, w, i) => sum + bit(n, i) * w, 0);
const names = ["משגיח", "זאב", "עז", "כרוב"];
const adjacent = (a: number, b: number, width: number) =>
  Math.abs((a % width) - (b % width)) +
    Math.abs(Math.floor(a / width) - Math.floor(b / width)) ===
  1;
const starts: Record<string, Position> = {
  "ten-bus": [0, 0],
  "garden-memory-pairs": [0, -1, -1, 0],
  "river-crossing": [0],
  hanoi: [0, 0, 0],
  "water-jugs": [0, 0],
  "lights-out": [21],
  "sliding-tiles": [1, 0, 3, 4, 2, 5],
  queens: [],
  "peg-jump": [11],
  "knight-path": [0],
  maze: [0],
  "path-sum": [0, 1],
  "binary-lock": [0],
  "balance-scale": [0, 0, 0],
  "change-maker": [],
  euclid: [42, 30],
  "target-machine": [2, 0],
  "sort-network": [3, 1, 4, 2],
  bridge: [0, 0],
  "robot-program": [0, 1],
  "turtle-polygon": [0, 0, 0, 0, 0],
  "fraction-fill": [],
  "interval-cover": [0],
  "color-map": [],
  "topological-order": [],
  "coordinate-hunt": [0, 0, 0],
  "number-bisection": [1, 31, 0, 0],
  "parity-nim": [7, 0],
  "word-chain": [],
  "logic-code": [],
};
export function startPuzzle(key: string) {
  if (!puzzleIndex.some((p) => p[0] === key)) throw Error("Unknown game");
  return starts[key].slice();
}
export function board(key: string, s: Position): Board {
  let view = "",
    won = false,
    turns: Turn[] = [];
  const [a, b, c] = s;
  switch (key) {
    case "ten-bus": return tenBus(a, b);
    case "garden-memory-pairs": {
      const places = ["חלון", "דלת", "שטיח", "שולחן"];
      const arrangements = [
        [0, 0, 1, 1],
        [0, 1, 0, 1],
        [0, 1, 1, 0],
        [1, 0, 0, 1],
        [1, 0, 1, 0],
        [1, 1, 0, 0],
      ];
      const cards = arrangements[s[3]] ?? arrangements[0];
      const names = ["סירה ⛵", "פרח ✿"];
      const pair = b >= 0 && c >= 0 && cards[b] === cards[c];
      const matched = pair ? a | (1 << b) | (1 << c) : a;
      view = places
        .map(
          (place, i) =>
            place +
            " · " +
            (bit(matched, i) || i === b || i === c
              ? names[cards[i]]
              : "קלף מכוסה"),
        )
        .join("\n");
      won = matched === 15;
      if (b >= 0 && c >= 0) {
        view +=
          "\n" +
          (pair
            ? "מצאתם זוג!"
            : "שני ציורים שונים. זכרו את המקומות לפני הכיסוי.");
        turns = [
          turn(pair ? "להמשיך לזוג הבא" : "לכסות את שני הקלפים", [
            matched,
            -1,
            -1,
            s[3],
          ]),
        ];
      } else {
        turns = places.flatMap((place, i) =>
          bit(matched, i) || i === b
            ? []
            : [
                turn("לפתוח ליד " + place, [
                  matched,
                  b < 0 ? i : b,
                  b < 0 ? -1 : i,
                  s[3],
                ]),
              ],
        );
      }
      break;
    }
    case "river-crossing": {
      const bank = (side: number) =>
        names.filter((_, i) => bit(a, i) === side).join(", ") || "ריקה";
      view = "גדה א · " + bank(0) + "\nגדה ב · " + bank(1);
      won = a === 15;
      for (let i = 0; i < 4; i++) {
        if (bit(a, 0) !== bit(a, i)) continue;
        const n = a ^ (1 | (1 << i));
        if (
          bit(n, 2) !== bit(n, 0) &&
          (bit(n, 2) === bit(n, 1) || bit(n, 2) === bit(n, 3))
        )
          continue;
        turns.push(turn(i ? "חצייה עם " + names[i] : "חצייה לבד", [n]));
      }
      break;
    }
    case "hanoi": {
      const top = (pole: number) => s.indexOf(pole);
      view = [0, 1, 2]
        .map(
          (p) =>
            "עמוד " +
            (p + 1) +
            " · " +
            (s
              .map((n, i) => (n === p ? i + 1 : 0))
              .filter(Boolean)
              .reverse()
              .join(", ") || "ריק"),
        )
        .join("\n");
      won = s.every((n) => n === 2);
      for (let from = 0; from < 3; from++)
        for (let to = 0; to < 3; to++) {
          const i = top(from),
            j = top(to);
          if (from === to || i < 0 || (j >= 0 && i >= j)) continue;
          turns.push(
            turn(
              "טבעת " + (i + 1) + " לעמוד " + (to + 1),
              s.map((n, k) => (k === i ? to : n)),
            ),
          );
        }
      break;
    }
    case "water-jugs": {
      view = "כלי קטן · " + a + " מתוך 3\nכלי גדול · " + b + " מתוך 5";
      won = a === 2 || b === 2;
      const x = Math.min(a, 5 - b),
        y = Math.min(b, 3 - a);
      turns = [
        turn("מילוי הקטן", [3, b]),
        turn("מילוי הגדול", [a, 5]),
        turn("ריקון הקטן", [0, b]),
        turn("ריקון הגדול", [a, 0]),
        turn("מזיגה מהקטן לגדול", [a - x, b + x]),
        turn("מזיגה מהגדול לקטן", [a + y, b - y]),
      ].filter((t) => String(t.next) !== String(s));
      break;
    }
    case "lights-out": {
      view = Array.from(
        { length: 5 },
        (_, i) => i + 1 + ": " + (bit(a, i) ? "דלוקה" : "כבויה"),
      ).join(" · ");
      won = a === 0;
      turns = Array.from({ length: 5 }, (_, i) =>
        turn("נורה " + (i + 1), [
          a ^
            (1 << i) ^
            (i > 0 ? 1 << (i - 1) : 0) ^
            (i < 4 ? 1 << (i + 1) : 0),
        ]),
      );
      break;
    }
    case "sliding-tiles": {
      view =
        s.slice(0, 3).join("  ") +
        "\n" +
        s.slice(3).join("  ") +
        "\n0 מסמן תא ריק.";
      won = String(s) === "1,2,3,4,5,0";
      const z = s.indexOf(0);
      turns = s.flatMap((v, i) =>
        adjacent(i, z, 3) ? [turn("הזזת " + v, swap(s, i, z))] : [],
      );
      break;
    }
    case "queens": {
      view =
        s.map((v, i) => "שורה " + (i + 1) + " · טור " + (v + 1)).join("\n") ||
        "לוח ריק · ארבע שורות וארבעה טורים";
      won = s.length === 4;
      turns = [0, 1, 2, 3]
        .filter((x) =>
          s.every((y, i) => x !== y && Math.abs(x - y) !== s.length - i),
        )
        .map((x) => turn("טור " + (x + 1), [...s, x]));
      break;
    }
    case "peg-jump": {
      view = Array.from(
        { length: 5 },
        (_, i) => i + 1 + (bit(a, i) ? "●" : "○"),
      ).join("  ");
      won = (a & (a - 1)) === 0;
      for (let i = 0; i < 5; i++)
        for (const d of [-1, 1]) {
          const j = i + 2 * d;
          if (j >= 0 && j < 5 && bit(a, i) && bit(a, i + d) && !bit(a, j))
            turns.push(
              turn("מתא " + (i + 1) + " לתא " + (j + 1), [
                a ^ (1 << i) ^ (1 << (i + d)) ^ (1 << j),
              ]),
            );
        }
      break;
    }
    case "knight-path": {
      view =
        "מסלול על לוח 4×4 (שורה,טור) · " +
        s
          .map((n) => "(" + [Math.floor(n / 4) + 1, (n % 4) + 1] + ")")
          .join(" ← ");
      won = s.length >= 6;
      const pos = s.at(-1)!;
      for (let n = 0; n < 16; n++) {
        const dx = Math.abs((n % 4) - (pos % 4)),
          dy = Math.abs((n >> 2) - (pos >> 2));
        if (dx * dy === 2 && !s.includes(n))
          turns.push(turn("למשבצת " + [1 + (n >> 2), 1 + (n % 4)], [...s, n]));
      }
      break;
    }
    case "maze":
    case "robot-program": {
      const walls = key === "maze" ? [1, 5, 7, 9] : [4, 6],
        dest = 15;
      const grid = Array.from({ length: 16 }, (_, i) =>
        i === a ? "●" : i === dest ? "◎" : walls.includes(i) ? "■" : "·",
      );
      view =
        Array.from({ length: 4 }, (_, i) =>
          grid.slice(i * 4, i * 4 + 4).join("   "),
        ).join("\n") + "\n● מיקום · ■ קיר · ◎ יעד";
      won = a === dest;
      const dirs = ["למעלה", "ימינה", "למטה", "שמאלה"],
        deltas = [-4, 1, 4, -1];
      if (key === "robot-program") {
        view += "\nכיוון · " + dirs[b];
        turns.push(
          turn("פנייה ימינה", [a, (b + 1) % 4]),
          turn("פנייה שמאלה", [a, (b + 3) % 4]),
        );
      }
      deltas.forEach((d, i) => {
        const n = a + d;
        if (
          n >= 0 &&
          n < 16 &&
          adjacent(n, a, 4) &&
          !walls.includes(n) &&
          (key === "maze" || b === i)
        )
          turns.push(
            turn(
              key === "maze" ? dirs[i] : "קדימה",
              key === "maze" ? [n] : [n, b],
            ),
          );
      });
      break;
    }
    case "path-sum": {
      const cells = [1, 3, 2, 4, 2, 1, 5, 4, 3];
      view =
        "1  3  2\n4  2  1\n5  4  3\nתא (שורה,טור) · " +
        [1 + Math.floor(a / 3), 1 + (a % 3)] +
        " · סכום " +
        b;
      won = a === 8 && b === 14;
      if (a % 3 < 2) turns.push(turn("ימינה", [a + 1, b + cells[a + 1]]));
      if (a < 6) turns.push(turn("למטה", [a + 3, b + cells[a + 3]]));
      break;
    }
    case "binary-lock": {
      const weights = [1, 2, 4, 8];
      view =
        "מתגים פעילים · " +
        (weights.filter((_, i) => bit(a, i)).join(" + ") || "אין") +
        "\nסכום · " +
        values(a, weights);
      won = a === 13;
      turns = weights.map((w, i) => turn("החלפת מצב " + w, [a ^ (1 << i)]));
      break;
    }
    case "balance-scale": {
      const w = [1, 3, 9],
        sum = s.reduce((v, n, i) => v + n * w[i], 0);
      view =
        "יתרון הכף הימנית · " +
        (8 - sum) +
        " ק״ג\n" +
        w
          .map((v, i) => v + " ק״ג · " + ["ימין", "בחוץ", "שמאל"][s[i] + 1])
          .join(" · ");
      won = sum === 8;
      turns = w.map((v, i) =>
        turn(
          "העברת משקולת " + v,
          s.map((n, j) => (i === j ? (n === 1 ? -1 : n + 1) : n)),
        ),
      );
      break;
    }
    case "change-maker":
    case "fraction-fill": {
      const change = key === "change-maker",
        max = change ? 4 : 2,
        total = s.reduce((x, y) => x + y, 0);
      view = change
        ? "מטבעות · " + (s.join(" + ") || "אין") + "\nסכום " + total
        : "מילוי · " + total + " מתוך 12 חלקים שווים";
      won = s.length === max && total === (change ? 23 : 9);
      if (s.length < max)
        turns = (change ? [1, 2, 5, 10] : [2, 3, 4, 6]).map((n) =>
          turn(
            change
              ? n + " שקלים"
              : { 2: "שישית", 3: "רבע", 4: "שליש", 6: "חצי" }[n]!,
            [...s, n],
          ),
        );
      break;
    }
    case "euclid": {
      view = "זוג המספרים · " + a + " , " + b;
      won = a === b;
      const hi = Math.max(a, b),
        lo = Math.min(a, b);
      if (!won) {
        turns = [turn("חיסור הקטן מהגדול", [lo, hi - lo])];
        if (hi % lo) turns.push(turn("החלפה בשארית החלוקה", [lo, hi % lo]));
      }
      break;
    }
    case "target-machine": {
      view = "ערך המכונה · " + a + "\nפעולות שבוצעו · " + b;
      won = a === 19;
      if (b < 4)
        turns = [
          turn("כפל בשלוש", [a * 3, b + 1]),
          turn("הוספת אחת", [a + 1, b + 1]),
          turn("חיסור שתיים", [a - 2, b + 1]),
        ];
      break;
    }
    case "sort-network": {
      view = "סדר הקרונות (משמאל לימין) · " + s.join(" | ");
      won = s.every((n, i) => !i || s[i - 1] < n);
      turns = s.flatMap((n, i) =>
        i && s[i - 1] > n
          ? [turn("החלפת " + s[i - 1] + " עם " + n, swap(s, i - 1, i))]
          : [],
      );
      break;
    }
    case "bridge": {
      const times = [1, 2, 5, 10],
        side = bit(a, 4);
      view =
        "צד היציאה · " +
        times.filter((_, i) => !bit(a, i)).join(", ") +
        "\nצד היעד · " +
        times.filter((_, i) => bit(a, i)).join(", ") +
        "\nזמן שחלף · " +
        b +
        " דקות";
      won = (a & 15) === 15 && b <= 17;
      for (let mask = 1; mask < 16; mask++) {
        const who = times.filter((_, i) => bit(mask, i));
        if (
          who.length > 2 ||
          times.some((_, i) => bit(mask, i) && bit(a, i) !== side)
        )
          continue;
        const cost = Math.max(...who);
        if (b + cost <= 17)
          turns.push(
            turn((side ? "חזרה · " : "חצייה · ") + who.join(" + "), [
              a ^ mask ^ 16,
              b + cost,
            ]),
          );
      }
      break;
    }
    case "turtle-polygon": {
      const [x, y, dir, edges, used] = s;
      view =
        "מיקום · (" +
        x +
        "," +
        y +
        ") · כיוון " +
        ["מזרח", "דרום", "מערב", "צפון"][dir] +
        " · צלעות " +
        edges;
      won = edges === 4 && x === 0 && y === 0 && used === 15;
      if (edges < 4) {
        turns = [turn("פנייה ימינה", [x, y, (dir + 1) % 4, edges, used])];
        if (!(used & (1 << dir)))
          turns.push(
            turn("ציור צלע", [
              x + [1, 0, -1, 0][dir],
              y + [0, 1, 0, -1][dir],
              dir,
              edges + 1,
              used | (1 << dir),
            ]),
          );
      }
      break;
    }
    case "interval-cover": {
      const masks = [3, 28, 32, 14, 48],
        names = ["1–2", "3–5", "6", "2–4", "5–6"],
        counts = [0, 0, 0, 0, 0, 0];
      masks.forEach((m, i) => {
        if (bit(a, i)) counts.forEach((_, j) => (counts[j] += bit(m, j)));
      });
      view = "מספר כיסויים לכל תא (1 עד 6) · " + counts.join(", ");
      won = counts.every((v) => v === 1);
      turns = masks.map((_, i) =>
        turn((bit(a, i) ? "הסרה " : "הנחה ") + names[i], [a ^ (1 << i)]),
      );
      break;
    }
    case "color-map": {
      const edges = [
          [0, 1],
          [0, 2],
          [1, 2],
          [1, 3],
          [2, 3],
        ],
        colors = ["כחול", "ירוק", "צהוב"];
      view =
        "גבולות · א–ב, א–ג, ב–ג, ב–ד, ג–ד\n" +
        s.map((n, i) => "אבגד"[i] + " · " + colors[n]).join(" | ");
      won = s.length === 4;
      turns = colors.flatMap((v, i) =>
        edges.some(([u, w]) => w === s.length && s[u] === i)
          ? []
          : [turn("צביעת " + "אבגד"[s.length] + " ב" + v, [...s, i])],
      );
      break;
    }
    case "topological-order": {
      const tasks = [
          "בחירת נושא",
          "איסוף נתונים",
          "שרטוט התרשים",
          "כתיבת הכותרת",
          "הרכבה סופית",
        ],
        deps = [[], [0], [1], [0], [2, 3]];
      view =
        "התרשים תלוי בנתונים, הכותרת תלויה בנושא וההרכבה דורשת תרשים וכותרת.\nבוצעו · " +
        (s.map((n) => tasks[n]).join(" ← ") || "טרם התחלתם");
      won = s.length === 5;
      turns = tasks.flatMap((t, i) =>
        s.includes(i)
          ? []
          : [turn(t, deps[i].every((n) => s.includes(n)) ? [...s, i] : s)],
      );
      break;
    }
    case "coordinate-hunt": {
      const targets = [
        [2, 1],
        [0, 2],
        [1, 0],
      ];
      view =
        "מיקום (x,y) · (" +
        a +
        "," +
        b +
        ") · יעד " +
        (targets[c]?.join(",") || "הושלם");
      won = c === 3;
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].forEach(([dx, dy]) => {
        const x = a + dx,
          y = b + dy;
        if (x >= 0 && x <= 2 && y >= 0 && y <= 2)
          turns.push(
            turn(
              dx
                ? "x " + (dx > 0 ? "+1" : "−1")
                : "y " + (dy > 0 ? "+1" : "−1"),
              [x, y, c + Number(String([x, y]) === String(targets[c]))],
            ),
          );
      });
      break;
    }
    case "number-bisection": {
      const target = 22;
      view = "טווח אפשרי · " + a + " עד " + b + " · ניחושים " + c;
      won = s[3] === target;
      if (c < 5 && !won) {
        turns = Array.from({ length: b - a + 1 }, (_, i) => a + i).map((n) =>
          turn(String(n), [
            n < target ? n + 1 : a,
            n > target ? n - 1 : b,
            c + 1,
            n,
          ]),
        );
      }
      break;
    }
    case "parity-nim": {
      view = "גפרורים שנותרו · " + a + (b ? " · היריב לקח " + b : "");
      won = a === 0 && b === 0;
      for (let n = 1; n <= Math.min(2, a); n++) {
        const left = a - n,
          reply = left ? Math.min(left, left % 3 || 1) : 0;
        turns.push(turn("לקיחת " + n, [left - reply, reply]));
      }
      break;
    }
    case "word-chain": {
      const words = ["גדר", "רכב", "ברק", "קול"];
      view =
        "שרשרת · " + (s.map((i) => words[i]).join(" ← ") || "בחרו מילת פתיחה");
      won = s.length === 4;
      turns = words.flatMap((w, i) =>
        s.includes(i) || (s.length && words[s.at(-1)!].at(-1) !== w[0])
          ? []
          : [turn(w, [...s, i])],
      );
      break;
    }
    case "logic-code": {
      const shapes = ["כוכב", "עיגול", "משולש"];
      view = "הקוד שבניתם · " + (s.map((i) => shapes[i]).join(" ← ") || "ריק");
      won = String(s) === "2,0,1";
      if (s.length < 3)
        turns = shapes.flatMap((w, i) =>
          s.includes(i) ? [] : [turn(w, [...s, i])],
        );
      break;
    }
    default:
      throw Error("Unknown game");
  }
  return { view, won, turns: won ? [] : turns };
}
