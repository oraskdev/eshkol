import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

const topic = "fact-or-opinion-grade-five";
const read = (name: string) => JSON.parse(readFileSync("src/lib/learning/" + name + ".json", "utf8"));
const bank: Record<string, {prompt:string; answer:string; why:string}[]> = read("worksheet-answers");
const sheets: {slug:string; topic:string; title:string; method:string; stages:{level:string; prompt:string}[]}[] = read("worksheet-index");

// Two separate clues in the passage and the expected evidence for each of the four tasks.
const rubric: Record<string, [string, string, RegExp, RegExp, RegExp, RegExp]> = {
  "fair-camera": ["שמונה ילדים","חמישה צוותים",/שמונה.*ההזמנה/,/חמישה.*בחצר/,/שמונה.*קסמים.*חמישה.*חידות/,/ילדים לצוותים.*נוכחות.*העדפה/],
  "clock-memory": ["נדמה לי","אביב 1999",/חבל.*פעמון/,/נדמה לי/,/1998.*1999.*חבל.*מחוגים/,/לא.*ביקור באביב/],
  "lunch-review": ["תשעה בחרו","איזו לחמנייה",/18/,/15.*18/,/החוג היום.*זיתים.*תירס/,/מכל השכבות.*תדירות.*אף פעם/],
  "play-dialogue": ["תקלה מאכזבת","שבוע לפני ההצגה",/את/,/תקלה.*השערה.*תחושה/,/תוכנן מראש.*התאכזבתי/,/לא.*רישום.*מסוף הערב/],
  "seedling-notes": ["תשעה סנטימטרים","ביום שלישי",/הגבוה בכל עציץ/,/3.*לאור בלבד/,/גבוה יותר.*שלישי.*המדף/,/כמה עציצים.*מים שווה.*שבוע/],
  "bus-route": ["שמונה ועשר","התחנה השלישית",/השוק.*הראשונה/,/שתי דקות.*שלוש דקות לפני/,/רביעי.*בגשר.*מתי עבר.*מהשוק/,/בפועל.*קודמת.*הלוח/],
  "river-name": ["שער האבן","דרך הצבים",/כחול.*שביל הגשר/,/שער האבן.*הבאר.*ירוק/,/שביל הבאר.*גדעון וחבריו.*דרך הצבים/,/שלט רשמי.*אז.*יופיו.*דעה/],
  "repair-count": ["שבע החלפות","בשלושה זוגות",/12.*פעמון.*סל/,/4.*פעמון.*2.*סל/,/12.*תשעה/,/תיקון.*אין.*רכיבה/],
  "poem-voice": ["אולי המטרייה","המציאה לו סיפור",/כיסא רטוב/,/אולי/,/שלי.*המציאה.*אין הוכחה/,/בלעדיה.*מרחק/],
  "sports-sign": ["ציור של כדור","שניים ביקשו עזרה",/שמונה.*שניים/,/שניים.*אין מדידת זמן/,/שמונה מעשרה.*בעיניי/,/קבוצות דומות.*חדשים.*אותו חץ.*זמן ובקשות עזרה/],
};

it("assigns the ten texts only to Grade 5 expression and reading", () => {
  const entries = worksheetEntries().filter(x => x.topic === topic);
  expect(entries.map(x => x.slug).sort()).toEqual(Object.keys(rubric).map(k => "read-"+k).sort());
  for (const item of entries) {
    expect(item.band).toBe("ה");
    expect([...item.subjects].sort()).toEqual(["הבעה וקריאה"]);
    expect(findTeachingSource(item.slug)).toMatchObject({lesson:topic,printLabel:"DfE · Literacy · Years 5–6"});
  }
});

it("grounds each stage in two-paragraph passages with distinct prompts and answer explanations", () => {
  const passages = new Set(), titles = new Set(), prompts = new Set();
  for (const [suffix,[first,second,...checks]] of Object.entries(rubric)) {
    const row = sheets.find(x => x.slug === "read-"+suffix)!;
    const paragraphs = row.method.split("\n");
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0],suffix).toContain(first);
    expect(paragraphs[1],suffix).toContain(second);
    expect(row.method.split(/\s+/).length).toBeGreaterThan(50);
    expect(row.stages.map(s=>s.level)).toEqual(["בסיס","ביניים","יישום","העמקה"]);
    expect(bank[row.slug].map(t=>t.prompt)).toEqual(row.stages.map(s=>s.prompt));
    passages.add(row.method);
    titles.add(row.title);
    checks.forEach((criterion,i)=>{
      const task = bank[row.slug][i];
      expect(task.answer,task.prompt).toMatch(criterion);
      expect(task.why.length).toBeGreaterThan(32);
      prompts.add(task.prompt);
    });
  }
  expect([passages.size,titles.size,prompts.size]).toEqual([10,10,40]);
});

it("checks the denominators, overlap and height difference separately from the answer text", () => {
  const votes = [9, 6];
  const totalVotes = votes.reduce((a,b)=>a+b);
  const tasters = totalVotes+3;
  expect(votes[0]).toBeGreaterThan(totalVotes/2);
  expect(votes[0]).toBe(tasters/2);
  expect(bank["read-lunch-review"][0].answer).toContain(String(tasters));
  const [bells,baskets,both] = [7,5,3];
  const onlyBell = bells-both, onlyBasket = baskets-both;
  const bikes = onlyBell+onlyBasket+both;
  expect(bikes).toBe(9);
  expect(bank["read-repair-count"][1].answer).toMatch(new RegExp(onlyBell+".*"+onlyBasket));
  expect(bank["read-repair-count"][2].answer).toContain("בתשעה זוגות");
  expect(bank["read-seedling-notes"][1].answer).toContain(String(9-6));
  const [arrival, departure, scheduled] = [10,12,15];
  expect([departure-arrival,scheduled-departure]).toEqual([2,3]);
  expect(bank["read-bus-route"][1].answer).toMatch(/שתי דקות.*שלוש דקות לפני/);
});
